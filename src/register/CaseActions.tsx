import { useCallback, useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, Check, CloudUpload, Crosshair, FileUp, Plus, Trash2, X } from 'lucide-react'
import { money, today } from './data'
import type { Actor, Action, Benefit, CaseProps, Command, Project, Parcel, Survey } from './model'
import { Attachment, CaseNotice, SwitchRole } from './CaseControls'
import { currentUser, isDemo, protectDraft, readDraft, requestJSON } from './session'
import { useFormLanguage } from './CaseLanguage'

const actionText: Record<Action, [Actor, string, string]> = {
  assign: ['Collector', 'Assign surveyor', 'Choose who will inspect this parcel. Record the reason for the assignment or change.'],
  approve: ['Collector', 'Approve proposal', 'Review the project purpose and parcel schedule before assigning field surveys.'],
  return: ['Collector', 'Return for correction', 'Specify the revisions required and a date for resubmission.'],
  reject: ['Collector', 'Reject proposal', 'This ends the case. Record a reason for the rejection.'],
  resubmit: ['Agency', 'Revise proposal', 'Address the collector’s comments and resubmit this case.'],
  survey: ['Surveyor', 'Record field survey', 'Verify the survey number and record observations at the site.'],
  notify: ['Collector', 'Issue notification', 'Record the publication reference and any consultation details.'],
  object: ['Collector', 'Log objection', 'Record the objection and hearing arrangements. This pauses the award.'],
  resolve: ['Collector', 'Resolve objection', 'Record the hearing outcome and decision reference.'],
  award: ['Collector', 'Declare award', 'Enter the compensation amount from the signed award for this parcel.'],
  pay: ['Finance', 'Record payment', 'Use a confirmed treasury reference. This records a payment without transferring money.'],
  reverse: ['Finance', 'Reverse payment', 'Record a confirmed reversal and its transaction reference.'],
  failed: ['Finance', 'Log failed transfer', 'Record an unsuccessful payment attempt. This leaves the payable amount unchanged.'],
  tender: ['Finance', 'Record tender', 'Record the treasury tender separately from confirmed payments.'],
  deposit: ['Finance', 'Record deposit', 'Record the deposit separately from confirmed payments.'],
  consult: ['Collector', 'Record proceedings', 'Enter references for each completed proceeding or explain why it does not apply.'],
  hearing: ['Collector', 'Record hearing', 'Attach the hearing record and describe the outcome before deciding the objection.'],
  handover: ['Agency', 'Confirm handover', 'Confirm receipt of this parcel and attach the signed acknowledgement.'],
  extend: ['Collector', 'Extend target date', 'Attach the approved extension. The original target date remains in the case history.'],
  rehabilitate: ['Rehabilitation', 'Record R&R delivery', 'Count only newly settled families that received all benefits due.'],
  possess: ['Collector', 'Record possession', 'Verify the signed possession memorandum and the receiving agency’s acknowledgement.'],
  close: ['Collector', 'Close case', 'All parcels are in possession. Confirm the handover file is complete before closing this case.'],
  hold: ['Collector', 'Place stay', 'Enter a court order reference and the restriction on this parcel.'],
  release: ['Collector', 'Release stay', 'Record the order lifting the restriction on this parcel.'],
  upload: ['Agency', 'Upload document', 'To add a version, use the same filename and scope. Upload fictional documents only.'],
}

function choices(project: Project, parcel: Parcel, secure: boolean): Action[] {
  if (project.stage === 'Submitted') return ['approve','return','reject']
  if (project.stage === 'Returned') return ['resubmit']
  if (project.stage !== 'Approved') return []
  if (project.parcels.every(p => p.step === 'Complete' && (!secure || p.handoverAt))) return ['close']
  if (secure && parcel.step === 'Complete' && !parcel.handoverAt) return ['handover']
  if (parcel.step === 'Complete') return []
  if (parcel.hold) return ['release']
  const list: Action[] = []
  if (parcel.step === 'Survey') {
    list.push('survey')
    if(secure&&currentUser()?.role==='Collector')list.push('assign')
  }
  if (parcel.step === 'Notification') list.push(secure && !parcel.consultedAt ? 'consult' : 'notify')
  if (parcel.step === 'Award') {
    if (parcel.objection) list.push(secure && !parcel.heardAt ? 'hearing' : 'resolve')
    else list.push('award','object')
  }
  if (parcel.step === 'Settlement') {
    if (parcel.paid < parcel.assessed) list.push('pay')
    if (parcel.settled < (parcel.entitled ?? parcel.displaced)) list.push('rehabilitate')
    if (secure && parcel.paid < parcel.assessed) list.push('failed', 'tender', 'deposit')
  }
  if (parcel.step === 'Possession') list.push('possess')
  if (parcel.paid) list.push('reverse')
  list.push('hold')
  if (secure) list.push('extend')
  return list
}

const parcelOptional = new Set<Action>(['approve','reject','return','close','extend'])
const noteOptional = new Set<Action>(['approve','close','upload'])
const treasury = new Set<Action>(['pay','reverse','failed','tender','deposit'])
const offlineSurvey = async (key: string, mode: 'read' | 'remove' | 'store', value?: Command) => {
  const payload = value && !isDemo() ? await protectDraft({ key, value }) : value
  const result = await new Promise<Command | string | undefined>((resolve, reject) => {
    const dbRequest = indexedDB.open('bhumi-register-field', 1)
    dbRequest.onupgradeneeded = () => dbRequest.result.createObjectStore('draft')
    dbRequest.onerror = () => reject(dbRequest.error)
    dbRequest.onsuccess = () => {
      const db = dbRequest.result
      const tx = db.transaction('draft', mode === 'read' ? 'readonly' : 'readwrite')
      const store = tx.objectStore('draft')
      const result = mode === 'read' ? store.get(key) :
        mode === 'remove' ? store.delete(key) : store.put(payload, key)
      tx.oncomplete = () => { db.close(); resolve(mode === 'read' ? result.result : undefined) }
      tx.onabort = () => { db.close(); reject(tx.error) }
    }
  })
  if (result === undefined) return undefined
  if (isDemo()) return typeof result === 'string' ? undefined : result
  if (typeof result !== 'string') throw new Error('Unreadable survey draft.')
  const draft = await readDraft<{ key: string; value: Command }>(result)
  if (draft.key !== key || draft.value.action !== 'survey') throw new Error('Unexpected survey draft.')
  return draft.value
}

const evidenceRequired = (a: Action) =>
  a === 'upload' || !isDemo() && !['assign','survey','approve','reject','return','close','resubmit'].includes(a)

function SurveyAssignment({parcel,approval}:{parcel:Parcel;approval:boolean}){
  const [officers,setOfficers]=useState<{id:string;name:string}[]>()
  const [error,setError]=useState(false)
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    let live=true
    requestJSON<{staff:{id:string;name:string}[]}>('/api/v1/surveyors')
      .then(({staff})=>{if(live)setOfficers(staff)})
      .catch(()=>{if(live)setError(true)})
    return ()=>{live=false}
  },[attempt])
  return <div className="cw-stack compact">
    <label>{approval?'Field surveyor for all parcels':'Field surveyor'}
      <select name="surveyorId" required={!approval} defaultValue="">
        <option value="" disabled={!approval}>{approval?'District pool · assign later':'Choose a surveyor'}</option>
        {!approval&&parcel.surveyorId&&<option value="district-pool">Return to district pool</option>}
        {officers?.map(o=><option key={o.id} value={o.id} disabled={o.id===parcel.surveyorId}>
          {o.name}{officers.some(s=>s.id!==o.id&&s.name===o.name)?' · '+o.id.slice(0,8):''}{o.id===parcel.surveyorId?' (current)':''}
        </option>)}
      </select>
    </label>
    {error?<button className="cw-link" type="button" onClick={()=>{setError(false);retry(v=>v+1)}}>Retry loading district surveyors</button>:
      !officers?<small>Checking district surveyors…</small>:officers.length===0?
      <small>No active surveyors. Ask an administrator to invite a field surveyor for this district.</small>:
      <small>A named assignment limits survey entry to that officer. Any active surveyor in this district can pick up a pooled parcel.</small>}
  </div>
}

function ProcedureFields({ parcel, action, amount }: { parcel: Parcel; action: Action; amount: number }) {
  const [allocations, setAllocations] = useState([{ recipient: '', amount: '' }])
  const [original, setOriginal] = useState('')
  const transfers = parcel.transactions || []
  const payments = transfers.filter(t => t.action === 'pay').map(t => ({
    ...t, balance: t.amount - transfers.filter(r => r.priorRef === t.treasuryRef).reduce((n, r) => n + r.amount, 0)
  })).filter(t => t.balance > 0)
  const delivery = (parcel.familyLinks || []).filter(f => f.primary).flatMap(f =>
    f.benefits.filter(b => !f.delivered?.includes(b)).map(b => ({ benefit:b, code:f.code })))
  const allocated = allocations.reduce((n, x) => n + Number(x.amount), 0)
  const edit = (i: number, field: string, value: string) =>
    setAllocations(allocations.map((a,j) => i === j ? { ...a, [field]:value } : a))
  return <>
    {(action === 'extend' || action === 'return') && <label>{action === 'extend' ? 'Revised target' : 'Correction deadline'}
      <input name="due" type="date" required min={today()}/>
    </label>}
    {evidenceRequired(action) && action !== 'upload' &&
      <label>Event date<input name="occurredOn" type="date" required max={today()} defaultValue={today()}/></label>}
    {action === 'consult' && <>
      <label>Impact assessment<input name="assessment" required maxLength={500}/></label>
      <label>Consultation<input name="consultation" required maxLength={500}/></label>
      <label>Consent<input name="consent" required maxLength={500}/></label>
    </>}
    {action === 'award' && <div className="cw-stack compact">
      <h3>Recipient shares</h3>
      <small>Use internal codes only. Exclude bank details and personal identifiers.</small>
      {allocations.map((row,i) => <div className="cw-share" key={i}>
        <label>Recipient code<input name="shareCode" required placeholder="R-01" maxLength={64} value={row.recipient}
          onChange={e => edit(i, 'recipient', e.target.value.toUpperCase())}/></label>
        <label>Share (₹)<input name="shareAmount" required type="number" step={1} min={1} value={row.amount}
          onChange={e => edit(i, 'amount', e.target.value)}/></label>
        {allocations.length > 1 && <button type="button" className="cw-icon-btn danger" aria-label={'Remove share ' + (i + 1)}
          onClick={() => setAllocations(allocations.filter((_, j) => i !== j))}><Trash2 size={15}/></button>}
      </div>)}
      <small>Allocated {money(allocated)} of {money(amount)}</small>
      <button type="button" className="cw-link" onClick={() => setAllocations([...allocations, { recipient:'', amount:'' }])}>
        <Plus size={16}/>Add recipient</button>
    </div>}
    {treasury.has(action) && <>
      {action === 'reverse' ? <>
        <label>Original payment<select name="priorRef" required value={original} onChange={e => setOriginal(e.target.value)}>
          <option value="">Select payment</option>
          {payments.map(t => <option key={t.treasuryRef} value={t.treasuryRef}>{t.treasuryRef} · {t.recipient} · {money(t.balance)}</option>)}
        </select></label>
        <input type="hidden" name="recipient" value={payments.find(t => t.treasuryRef === original)?.recipient || ''}/>
      </> : <label>Recipient<select name="recipient" required>
        <option value="">Select recipient</option>
        {(parcel.allocations || []).map(a => {
          const due = a.amount - transfers.filter(t => t.recipient === a.recipient)
            .reduce((sum, t) => sum + (t.action === 'pay' ? t.amount : t.action === 'reverse' ? -t.amount : 0), 0)
          return <option key={a.recipient} value={a.recipient} disabled={!due}>{a.recipient} · {money(due)} due</option>
        })}
      </select></label>}
      <label>Treasury reference<input name="treasuryRef" maxLength={64} required placeholder="Unique transaction ID"/></label>
    </>}
    {action === 'rehabilitate' && <label>Outstanding family benefit<select name="delivery" required>
      <option value="">Select benefit</option>
      {delivery.map(d => <option key={d.code + d.benefit} value={d.code + ':' + d.benefit}>{d.code} · {d.benefit}</option>)}
    </select></label>}
  </>
}

function decisionFields(form: HTMLFormElement, action: Action): Partial<Command> {
  const data = new FormData(form)
  const fields = Object.fromEntries(['surveyorId','due','occurredOn','recipient','treasuryRef','priorRef','consultation','consent','assessment']
    .filter(k => data.has(k)).map(k => [k, String(data.get(k))]))
  if (action === 'assign' && fields.surveyorId === 'district-pool') fields.surveyorId = ''
  if (action === 'award') {
    const amounts = data.getAll('shareAmount')
    return { ...fields, allocations: data.getAll('shareCode').map((code,i) => ({ recipient:String(code), amount:Number(amounts[i]) })) }
  }
  if (action === 'rehabilitate') {
    const [familyCode, benefit] = String(data.get('delivery')).split(':')
    return { ...fields, familyCode, benefit: benefit as Benefit }
  }
  return fields
}

type Props = Pick<CaseProps, 'actor' | 'switchActor' | 'execute'> & {
  project: Project; parcel: Parcel; correct: () => void; upload: boolean; saved: (message:string) => void
}
export function CaseActions({ project, parcel, actor, switchActor, execute, correct, upload, saved }: Props) {
  const secure = !isDemo()
  const available: Action[] = upload ? ['upload'] : choices(project, parcel, secure)
  const [chosen, choose] = useState<Action>()
  const preferred = secure && available.find(k => !['hold','extend','reverse'].includes(k) && actionText[k][0] === actor)
  const action = chosen && available.includes(chosen) ? chosen : preferred || available[0]
  const [defaultRole, label, help] = actionText[action] ?? []
  const role = upload && !['National','Auditor','State'].includes(actor) ? actor : defaultRole
  const [scope, setScope] = useState('')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [file, setFile] = useState<Command['file']>()
  const [gps, setGps] = useState<Survey>()
  const [reading, setReading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState<{ version:number; action:Action }>()
  const [queued, setQueued] = useState<Command>()
  const working = useRef(false)
  const pending = useRef<Command | undefined>(undefined)
  const key = (secure ? currentUser()?.id + ':' : '') + project.id + ':' + parcel.id
  const surveyor = actor === 'Surveyor' && !upload
  const otherOfficer=secure&&actor==='Surveyor'&&!!parcel.surveyorId&&parcel.surveyorId!==currentUser()?.id
  const language = useFormLanguage()
  const localise = secure && surveyor && (action === 'survey' || !!queued)
  const hi = localise && language.hi
  const t = hi ? language.t : (value: string) => value
  const max = action === 'reverse' ? parcel.paid : treasury.has(action) ? parcel.assessed - parcel.paid :
    !secure && action === 'rehabilitate' ? parcel.displaced - parcel.settled : undefined
  const optional = !secure ? noteOptional.has(action) : action === 'upload'
  const count = action === 'rehabilitate'
  const quantities = max !== undefined || action === 'award'
  const blocked = busy || reading || locating
  const [locationError, setLocationError] = useState('')

  const sync = useCallback(async (command: Command) => {
    if (working.current) return
    working.current = true
    setBusy(true)
    setError('')
    try {
      if (!navigator.onLine) throw new TypeError('Offline')
      await execute(project.id, command)
      if (command.action === 'survey') {
        try { await offlineSurvey(key, 'remove') } catch { /* Retry is safe with the same request ID. */ }
        setQueued(undefined)
      }
      setFile(undefined)
      setEditing(undefined)
      setGps(undefined)
      setLocationError('')
      setNote('')
      setAmount('')
      choose(undefined)
      pending.current = undefined
      saved(hi ? 'मामले के इतिहास में सहेजा गया।' : 'Saved to the case history.')
    } catch (err) {
      if (command.action === 'survey' && (!navigator.onLine || err instanceof TypeError)) {
        try {
          await offlineSurvey(key, 'store', command)
          setQueued(command)
        } catch {
          setError('Unable to save on this device. Keep this page open and retry when connected.')
        }
      } else setError(err instanceof Error ? err.message : 'Unable to save. Try again.')
    } finally {
      working.current = false
      setBusy(false)
    }
  }, [key, execute, project.id, saved, hi, setFile, setNote, setAmount, setBusy, setError, setEditing, setGps, setLocationError, setQueued, choose])

  useEffect(() => {
    if (!surveyor) return
    let cancelled = false
    offlineSurvey(key, 'read').then(draft => {
      if (!cancelled) setQueued(draft)
    }).catch(() => { /* No saved draft on this device. */ })
    return () => { cancelled = true }
  }, [key, surveyor])
  useEffect(() => {
    if (!surveyor || !queued || otherOfficer) return
    const retry = () => { void sync(queued) }
    window.addEventListener('online', retry)
    return () => window.removeEventListener('online', retry)
  }, [surveyor, queued, sync, otherOfficer])

  function locate() {
    setEditing({ version: project.version, action })
    setLocationError('')
    if (!navigator.geolocation) { setLocationError('GPS is unavailable. Location left blank.'); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude: lat, longitude: lng, accuracy } = pos.coords
      setGps({ lat, lng, accuracy, time: new Date(pos.timestamp).toISOString() })
      setLocating(false)
    }, () => {
      setGps(undefined)
      setLocationError('Location unavailable. Check permissions or save without a location.')
      setLocating(false)
    }, { enableHighAccuracy: true, timeout: 12000 })
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (blocked || actor !== role) return
    if (action === 'resubmit') { correct(); return }
    if (!optional && !note.trim()) { setError('Enter the decision or evidence reference.'); return }
    if (evidenceRequired(action) && !file) { setError('Attach the supporting document.'); return }
    const command: Command = {
      action, version: editing?.version ?? project.version, note: note.trim(), requestId: crypto.randomUUID(), file,
      parcelId: upload ? scope || undefined : parcelOptional.has(action) ? undefined : parcel.id,
      amount: quantities ? Number(amount) : undefined,
      gps: action === 'survey' ? gps || { lat: null, lng: null, accuracy: null, time: new Date().toISOString() } : undefined,
      ...(secure ? decisionFields(e.currentTarget, action) : {}),
    }
    if (!pending.current || pending.current.action !== action) pending.current = command
    await sync(pending.current)
  }

  if(otherOfficer&&!upload&&parcel.step==='Survey')return <div className="cw-stack">
    <h3>Assigned to {parcel.surveyorName}</h3>
    <p>Only the assigned officer can submit this survey. Contact the district collector for reassignment.</p>
    {queued&&<small>Your offline draft is still on this device. Automatic sync is paused.</small>}
  </div>
  if (queued && surveyor) return <div className="cw-stack" lang={hi ? 'hi' : 'en'}>
    {language.control}
    <h3><CloudUpload size={19}/>{t('Survey pending sync')}</h3>
    <p>{t('This survey is saved on this device. Stay on this parcel as Surveyor to retry on reconnect.')}</p>
    <p>{queued.note}</p>
    <CaseNotice message={t(error)}/>
    <button className="cw-btn" disabled={busy} onClick={() => sync(queued)}>{t('Sync survey')}</button>
    {!busy && <button className="cw-btn secondary" onClick={async () => {
      try { await offlineSurvey(key, 'remove') } catch { setError('Unable to clear the local draft.'); return }
      setNote(action === 'survey' ? queued.note : '')
      setGps(action === 'survey' ? queued.gps : undefined)
      setFile(action === 'survey' ? queued.file : undefined)
      setEditing(undefined)
      pending.current = undefined
      setQueued(undefined)
      setError('')
    }}>{t(action === 'survey' ? 'Move to form for review' : 'Remove local copy')}</button>}
  </div>
  if (!action || (upload && ['Closed','Rejected'].includes(project.stage))) {
    return <div className="cw-stack">
      <h3><Check size={18}/>{project.stage === 'Approved' ? 'Possession recorded' : 'Case ' + project.stage.toLowerCase()}</h3>
      <p>{project.stage === 'Approved' ? 'Choose another parcel to continue. Close the case once all are complete.' :
        project.stage === 'Rejected' ? project.history.find(c => c.action === 'reject')?.note : 'You can still review evidence and history.'}</p>
    </div>
  }
  if (editing && editing.version !== project.version && !busy) return <div className="cw-stack">
    <CaseNotice message="This case changed while you were editing. Check the latest record before continuing."/>
    <button className="cw-btn secondary" type="button" onClick={() => {
      if (editing.action !== action) {
        setNote(''); setAmount(''); setFile(undefined); setGps(undefined)
      }
      pending.current = undefined
      setEditing(undefined)
      setError('')
    }}>{editing.action === action ? 'Review entry against update' : 'Discard entry and show next action'}</button>
  </div>
  return <form className="cw-stack" lang={hi ? 'hi' : 'en'} onSubmit={submit}>
    {localise && language.control}
    <div className="cw-bar"><h3>{upload ? <FileUp size={18}/> : <ArrowRight size={18}/>}{upload ? 'Add evidence' : t('Next action')}</h3><span className="cw-badge">{t(role)}</span></div>
    {available.length > 1 ? <label className="cw-action">
      <select aria-label={t('Action')} value={action} disabled={blocked} onChange={e => {
        choose(e.target.value as Action)
        setEditing(undefined); setError(''); pending.current = undefined
        setAmount(''); setNote(''); setGps(undefined); setFile(undefined); setLocationError('')
      }}>{available.map(a => <option key={a} value={a}>{t(actionText[a][1])}</option>)}</select>
    </label> : !upload && <b>{t(label)}</b>}
    <p>{secure && action === 'upload' ? 'Use the same filename and scope to add a new version.' :
      secure && action === 'possess' ? 'Attach the signed possession memorandum. The receiving agency confirms handover afterwards.' :
      secure && action === 'rehabilitate' ? 'Record one delivered benefit at a time with dated proof.' : t(help)}</p>
    {secure && !!parcel.pendingLinked && parcel.step === 'Settlement' &&
      <small>{parcel.pendingLinked} shared family records need R&R completion on the first linked parcel.</small>}
    {!upload && (parcel.hold || parcel.objection || project.stage === 'Returned') &&
      <CaseNotice message={parcel.hold || parcel.objection || project.history.find(c => c.action === 'return')?.note || ''}/>}
    {actor !== role ? <>
        {!secure && <small>Demo role required for this action</small>}
        <SwitchRole role={role} onSwitch={switchActor}/>
      </> : <>
        {action !== 'resubmit' && <fieldset className="cw-stack" disabled={busy} onChange={() => {
          setEditing({ version: project.version, action })
          setError(''); pending.current = undefined
        }}>
          {secure&&actor==='Collector'&&['approve','assign'].includes(action)&&
            <SurveyAssignment key={action+project.version} parcel={parcel} approval={action==='approve'}/>}
          {upload && <label>File scope<select value={scope} required={secure&&actor==='Surveyor'&&project.parcels.some(p=>!!p.surveyorId)} onChange={e => setScope(e.target.value)}>
            <option value="">{secure&&actor==='Surveyor'&&project.parcels.some(p=>p.surveyorId)?'Choose a parcel':'Entire case'}</option>
            {project.parcels.map(p => <option key={p.id} value={p.id} disabled={secure&&actor==='Surveyor'&&!!p.surveyorId&&p.surveyorId!==currentUser()?.id}>{p.village} · {p.survey}</option>)}
          </select></label>}
          {action === 'survey' && <>
            {gps?.lat != null && gps.lng != null && <div className="cw-bar">
              <span>{gps.lat.toFixed(6)}, {gps.lng.toFixed(6)} {gps.accuracy !== null && '± ' + Math.round(gps.accuracy) + ' m'}</span>
              <button type="button" className="cw-icon-btn" aria-label={t('Clear location')} onClick={() => { setGps(undefined); pending.current = undefined }}><X size={16}/></button>
            </div>}
            <button type="button" className="cw-btn secondary" disabled={locating} onClick={() => { pending.current = undefined; locate() }}>
              <Crosshair size={16}/>{t(locating ? 'Locating…' : 'Capture GPS')}
            </button>
            <small>{t(locationError || 'GPS is optional. Missing coordinates stay blank.')}</small>
          </>}
          {quantities && <label>{count ? 'Families settled' : 'Amount (₹)'}
            <input required type="number" min="1" max={max || Number.MAX_SAFE_INTEGER} step="1" value={amount} placeholder={max ? String(max) : 'Whole rupees'} onChange={e => setAmount(e.target.value)}/>
            {max && <small>Maximum {count ? max : money(max)}</small>}
          </label>}
          {secure && <ProcedureFields key={action + project.version} parcel={parcel} action={action} amount={Number(amount)}/>}
          <label>{action === 'survey' ? t('Field observations') : upload ? 'Document note' : 'Decision or reference'}{optional && ' (optional)'}
            <textarea rows={3} required={!optional} maxLength={4000} value={note} onChange={e => setNote(e.target.value)}/>
          </label>
          {secure && evidenceRequired(action) && !upload && <small>Supporting document required</small>}
          <Attachment hi={hi} required={evidenceRequired(action)} file={file} onBusy={setReading} change={value => { pending.current = undefined; setFile(value) }}/>
        </fieldset>}
        <CaseNotice message={t(error)}/>
        <button type="submit" className={'cw-btn' + (['reject','hold','reverse'].includes(action) ? ' warning' : '')} disabled={blocked}>
          {t(busy ? 'Saving…' : label)}<ArrowRight size={16}/>
        </button>
      </>}
  </form>
}
