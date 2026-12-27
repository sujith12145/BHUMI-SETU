import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft, ArrowRight, Check, ChevronLeft, ClipboardCheck, FileCheck2, Layers3,
  MapPin, Pencil, Plus, Send, Trash2,
} from 'lucide-react'
import { sectors, states } from './data'
import { benefits, type CaseProps, type Command, type FamilyLink, type NewParcel, type NewProject, type Project } from './model'
import { Attachment, CaseNotice, SwitchRole } from './CaseControls'
import { currentUser, isDemo } from './session'
import { useFormLanguage } from './CaseLanguage'

const parcel = (): NewParcel => ({ survey: '', village: '', area: 0, families: 0, displaced: 0, familyLinks: isDemo() ? undefined : [] })
const blank = (): NewProject => ({
  name: '', agency: currentUser()?.agency || '', sector: '', purpose: '', state: currentUser()?.state || '',
  district: currentUser()?.district || '', due: '', parcels: [parcel()]
})
const steps = ['Project details', 'Land parcels', 'Review & submit']
const icons = [FileCheck2, Layers3, ClipboardCheck]
const draftKey = 'bhumi.proposal.draft.v1'

function initial(project?: Project) {
  if (project) {
    const { name, agency, sector, purpose, state, district, due, parcels } = project
    return {
      name, agency, sector, purpose, state, district, due,
      parcels: parcels.map(({ survey, village, area, families, displaced, ulpin, familyLinks }) =>
        ({ survey, village, area, families, displaced, ulpin, familyLinks }))
    }
  }
  if (!isDemo()) return blank()
  try {
    const stored = JSON.parse(sessionStorage.getItem(draftKey) || 'null')
    if (stored?.parcels?.length && typeof stored?.name === 'string') return stored as NewProject
  } catch { /* Session storage may be disabled. */ }
  return blank()
}

function FamilySchedule({ links, update, t }: { t: (s: string) => string; links: FamilyLink[]; update: (next: FamilyLink[]) => void }) {
  const edit = (index: number, changes: Partial<FamilyLink>) =>
    update(links.map((link, i) => i === index ? { ...link, ...changes } : link))
  return <div className="cw-stack compact">
    <h3>{t('Family entitlements')}</h3>
    <small>{t('Use case-specific codes only. Repeat a code on linked parcels with the same benefits. Leave empty if no families are affected.')}</small>
    {links.map((link, i) => <fieldset key={i} className="cw-family cw-stack compact">
      <div className="cw-bar">
        <label>{t('Family code')}<input maxLength={64} required pattern="[a-zA-Z0-9][a-zA-Z0-9_.\/\-]*" value={link.code} placeholder="HF-1"
          onChange={e => edit(i, { code: e.target.value.toUpperCase() })}/></label>
        <button type="button" className="cw-icon-btn danger" aria-label={t('Remove family') + ' ' + (i + 1)}
          onClick={() => update(links.filter((_, j) => j !== i))}><Trash2 size={16}/></button>
      </div>
      <div className="cw-choices">
        <label><input type="checkbox" checked={link.displaced} onChange={e => edit(i, { displaced: e.target.checked })}/>{t('Displaced')}</label>
      </div>
      <small>{t('Benefits due')}</small>
      <div className="cw-choices">{benefits.map(b => <label key={b}><input type="checkbox" checked={link.benefits.includes(b)}
        onChange={e => edit(i, { benefits: e.target.checked ? [...link.benefits, b] : link.benefits.filter(x => x !== b) })}/>{t(b)}</label>)}</div>
    </fieldset>)}
    <button type="button" className="cw-link" onClick={() => update([...links, { code:'', displaced:false, benefits:[] }])}><Plus size={16}/>{t('Add affected family')}</button>
  </div>
}

export function NewProposal({ actor, switchActor, back, create, execute, open, correction, onCorrected }:
    CaseProps & { correction?: Project; onCorrected?: () => void }) {
  const [step, setStep] = useState(0)
  const {hi, t, control} = useFormLanguage()
  const [draft, setDraft] = useState<NewProject>(() => initial(correction))
  const [note, setNote] = useState('')
  const [attachment, setAttachment] = useState<Command['file']>()
  const [saved, setSaved] = useState(() => Boolean(!correction && draft.name))
  const [reading, setReading] = useState(false)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const form = useRef<HTMLFormElement>(null)
  const requestId = useRef('')
  const { name, agency, purpose, sector, state, district, due, parcels } = draft
  const secure = !isDemo()
  const totalFamilies = secure ? new Set(parcels.flatMap(p => (p.familyLinks || []).map(f => f.code).filter(Boolean))).size :
    parcels.reduce((s, p) => s + p.families, 0)
  const update = (fields: Partial<NewProject>) => {
    requestId.current = ''
    setError('')
    const next = { ...draft, ...fields }
    setDraft(next)
    if (!correction && !secure) {
      try {
        sessionStorage.setItem(draftKey, JSON.stringify(next))
        setSaved(true)
      } catch { setSaved(false) }
    }
  }
  const changeParcel = (i: number, fields: Partial<NewParcel>) =>
    update({ parcels: parcels.map((p, index) => index === i ? { ...p, ...fields } : p) })
  function go(next: number) {
    setStep(next)
    setError('')
    form.current?.scrollIntoView({ block: 'start' })
  }
  async function advance(e: FormEvent) {
    e.preventDefault()
    if (sending || reading) return
    if (step === 1) {
      const keys = parcels.map(p => [p.village.trim().toLowerCase(), p.survey.trim().toLowerCase()].join('|'))
      if (new Set(keys).size !== keys.length) {
        setError('A survey number appears twice in the same village. Enter a unique survey number or subdivision.')
        return
      }
    }
    if (step < 2) return go(step + 1)
    if (actor !== 'Agency') return
    if (secure && !attachment) { setError('Attach the proposed plan.'); return }
    setSending(true)
    try {
      requestId.current ||= crypto.randomUUID()
      const submitted = correction
        ? await execute(correction.id, { action: 'resubmit', note, version: correction.version,
            requestId: requestId.current, file: attachment, proposal: draft })
        : await create(draft, requestId.current, attachment)
      if (!correction && !secure) {
        try { sessionStorage.removeItem(draftKey) } catch { /* Session storage disabled. */ }
      }
      onCorrected?.()
      open(submitted.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Submission failed. Review the proposal and try again.')
    } finally { setSending(false) }
  }
  const ha = parcels.reduce((s, p) => s + p.area, 0).toLocaleString('en-IN', { maximumFractionDigits: 4 })
  const StageIcon = icons[step]
  return <div className="cw cw-stack" lang={hi ? 'hi' : 'en'}>
    <div className="cw-heading">
      <div className="cw-bar"><button type="button" className="cw-link" onClick={back}><ChevronLeft size={16}/>{t(correction ? 'Back to case' : 'Back')}</button>{control}</div>
      <h1>{t(correction ? 'Revise proposal' : 'New proposal')}</h1>
      <p>{correction ? correction.id : t('Create a land acquisition case for district scrutiny.')}</p>
    </div>
    {correction && <CaseNotice message={correction.history.find(c => c.action === 'return')?.note || t('Update the proposal and resubmit it.')}/>}
    <form ref={form} className="cw-layout wizard" onSubmit={advance}>
      <aside className="cw-stack cw-aside">
        <div className="cw-card cw-steps">
          {steps.map((label, i) =>
            <button type="button" key={label} className={i === step ? 'current' : i < step ? 'done' : ''}
                disabled={i >= step || sending} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>
              <span>{i < step ? <Check size={16}/> : i+1}</span>{t(label)}
            </button>
          )}
        </div>
        <div className="cw-card cw-stack cw-draft">
          <h3><MapPin size={17}/>{t('Proposal summary')}</h3>
          <div><b>{name || t('Untitled project')}</b><p>{[district, state].filter(Boolean).join(', ') || t('Location pending')}</p></div>
          <dl className="cw-facts">
            <div><dt>{t('Parcels')}</dt><dd>{parcels.length}</dd></div>
            <div><dt>{t('Area proposed')}</dt><dd>{ha} {t('ha')}</dd></div>
            <div><dt>{t('Affected families')}</dt><dd>{totalFamilies}</dd></div>
          </dl>
          {saved && <small>Draft saved in this tab. Files are excluded.</small>}
        </div>
      </aside>
      <div className="cw-card cw-stack">
        <header className="cw-form-title">
          <span><StageIcon size={21}/></span>
          <div><small>{hi ? 'चरण ' + (step + 1) + ' / 3' : 'Step ' + (step + 1) + ' of 3'}</small><h2>{t(steps[step])}</h2></div>
        </header>
        <fieldset disabled={sending} className="cw-stack">
          {step === 0 && <div className="cw-grid">
            <label className="wide">{t('Project name')}<input autoComplete="off" required pattern=".*\S.*" maxLength={200} value={name} placeholder={t('e.g. North bank irrigation canal')} onChange={e => update({ name: e.target.value })}/></label>
            <label>{t('Requiring agency')}<input readOnly={secure} required pattern=".*\S.*" maxLength={200} placeholder={t('Department or organisation')} value={agency} onChange={e => update({ agency: e.target.value })}/></label>
            <label>{t('Sector')}<select required value={sector} onChange={e => update({ sector: e.target.value })}>
              <option value="">{t('Select sector')}</option>
              {Array.from(new Set([...sectors, sector])).filter(Boolean).map(s => <option key={s} value={s}>{t(s)}</option>)}
            </select></label>
            <label>{t('State or union territory')}<select disabled={secure} required value={state} onChange={e => update({ state: e.target.value, district: '' })}>
              <option value="">{t('Select state or UT')}</option>
              {Array.from(new Set([...states, state])).filter(Boolean).map(s => <option key={s}>{s}</option>)}
            </select></label>
            <label>{t('District')}<input readOnly={secure} required pattern=".*\S.*" maxLength={100} value={district} placeholder={t('District name')} onChange={e => update({ district: e.target.value })}/></label>
            {secure && <small className="wide">{t('Your account sets the requiring agency and jurisdiction. Drafts stay in this form until submitted.')}</small>}
            <label className="wide">{t('Project purpose')}<textarea required maxLength={4000} rows={3} value={purpose} placeholder={t('Describe the land requirement and the intended public benefit.')} onChange={e => update({ purpose: e.target.value })}/></label>
            <label>{t('Target date')}<input type="date" required value={due} onChange={e => update({ due: e.target.value })}/></label>
          </div>}
          {step === 1 && <>
            <p>{hi ? 'हर सर्वेक्षण उपविभाग अलग दर्ज करें। कई भूखंडों से जुड़ा परिवार परियोजना में एक बार गिना जाएगा।' : 'Enter each survey subdivision separately. ' + (secure ? 'A family linked to several parcels counts once in project totals.' : 'Count a family once, even if it holds several parcels.')}</p>
            {parcels.map((p,i) => <section key={i} className="cw-stack cw-inset">
              <div className="cw-bar">
                <h3>{t('Parcel')} {i + 1}</h3>
                {parcels.length > 1 && <button type="button" className="cw-icon-btn danger" aria-label={t('Remove parcel') + ' ' + (i + 1)}
                  onClick={() => update({ parcels: parcels.filter((_, index) => i !== index) })}><Trash2 size={16}/></button>}
              </div>
              <div className="cw-grid">
                <label>{t('Village')}<input required pattern=".*\S.*" value={p.village} maxLength={120} placeholder={t('Village name')} onChange={e => changeParcel(i, { village: e.target.value })}/></label>
                <label>{t('Survey number')}<input required pattern=".*\S.*" value={p.survey} maxLength={100} placeholder={t('e.g. 148/2A')} onChange={e => changeParcel(i, { survey: e.target.value })}/></label>
                <label>{t('Area (ha)')}<input required type="number" min="0.0001" step="0.0001" max="10000000" value={p.area || ''} placeholder="0.00" onChange={e => changeParcel(i, { area: +e.target.value })}/></label>
                <label>{t('ULPIN (optional)')}<input maxLength={64} value={p.ulpin || ''} placeholder={t('Land parcel ID')} onChange={e => changeParcel(i, { ulpin: e.target.value })}/></label>
                {!secure && <>
                  <label>{t('Affected families')}<input type="number" min="0" max="10000000" placeholder="0" value={p.families || ''} onChange={e => changeParcel(i, { families: +e.target.value })}/></label>
                  <label>Displaced families<input type="number" min="0" max={p.families} placeholder="0" value={p.displaced || ''} onChange={e => changeParcel(i, { displaced: +e.target.value })}/></label>
                </>}
              </div>
              {secure && <FamilySchedule t={t} links={p.familyLinks || []} update={familyLinks => changeParcel(i, {
                familyLinks, families: familyLinks.length, displaced: familyLinks.filter(f => f.displaced).length,
              })}/>}
            </section>)}
            {parcels.length < 250 && <button type="button" className="cw-btn secondary" onClick={() => update({ parcels: [...parcels, parcel()] })}><Plus size={16}/>{t('Add parcel')}</button>}
          </>}
          {step === 2 && <>
            <div className="cw-bar"><h3>{name}</h3><button type="button" className="cw-link" onClick={() => go(0)}><Pencil size={14}/>{t('Edit details')}</button></div>
            <p>{purpose}</p>
            <dl className="cw-facts">
              <div><dt>{t('Agency')}</dt><dd>{agency}</dd></div>
              <div><dt>{t('Sector')}</dt><dd>{t(sector)}</dd></div>
              <div><dt>{t('District, state')}</dt><dd>{district}, {state}</dd></div>
              <div><dt>{t('Target date')}</dt><dd>{due}</dd></div>
            </dl>
            <div className="cw-bar"><h3>{t('Land schedule')}</h3><button type="button" className="cw-link" onClick={() => go(1)}><Pencil size={14}/>{t('Edit parcels')}</button></div>
            {parcels.map((p,i) => <div className="cw-inset" key={i}>
              <div className="cw-bar"><b>{p.village} · {p.survey}</b><b>{p.area} {t('ha')}</b></div>
              <p>{secure ? (p.familyLinks?.length || 0) + ' ' + t('linked families') : p.families + ' affected, ' + p.displaced + ' displaced'}{p.ulpin && ' · ' + p.ulpin}</p>
            </div>)}
            {correction && <label>{t('Correction note')}<textarea rows={2} required maxLength={4000} value={note} onChange={e => { setNote(e.target.value); requestId.current = '' }}/></label>}
            {secure && <h3>{t(correction ? 'Revised plan' : 'Proposal plan')} · {t('Required')}</h3>}
            <Attachment hi={hi} required={secure} file={attachment} change={f => { setAttachment(f); requestId.current = '' }} onBusy={setReading}/>
            <small>{!secure && 'Use fictional records only. '}{t('The district collector will review this proposal.')}</small>
            {!secure && actor !== 'Agency' && <p>Only the requiring agency can submit. Switch the demo role to keep your draft and continue.</p>}
          </>}
        </fieldset>
        <CaseNotice message={t(error)}/>
        <div className="cw-footer">
          <button type="button" disabled={sending} className="cw-btn ghost" onClick={() => step ? go(step-1) : back}>
            <ArrowLeft size={16}/>{t(step ? 'Previous' : 'Cancel')}
          </button>
          {step === 2 && actor !== 'Agency' ? <SwitchRole role="Agency" onSwitch={switchActor}/> :
            <button className="cw-btn" disabled={sending || reading} type="submit">
              {step < 2 ? <>{t('Continue')}<ArrowRight size={16}/></> : <><Send size={16}/>{t(sending ? 'Submitting…' : correction ? 'Resubmit proposal' : 'Submit proposal')}</>}
            </button>}
        </div>
      </div>
    </form>
  </div>
}
