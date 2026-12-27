import { useEffect, useState } from 'react'
import { Building2, CalendarDays, Check, ChevronDown, ChevronLeft, Download, FileText, FolderOpen,
  History, Landmark, Layers3, MapPin, ReceiptIndianRupee, UsersRound } from 'lucide-react'
import type { CaseProps, Change, Evidence, Parcel, Project, Step } from './model'
import { actors, date, money, number, parcelStatus, shortMoney } from './data'
import { downloadEvidence } from './api'
import { NewProposal } from './CaseProposal'
import { CaseActions } from './CaseActions'
import { CaseNotice } from './CaseControls'
import { isDemo } from './session'
import './CaseWorkspace.css'

export { NewProposal }

const stages: Step[] = ['Survey','Notification','Award','Settlement','Possession','Complete']
const events: Record<Change['action'], string> = {
  assign: 'Survey assignment changed',
  submit: 'Proposal submitted', approve: 'Proposal approved', return: 'Correction requested',
  resubmit: 'Proposal revised', reject: 'Proposal rejected', survey: 'Survey recorded',
  notify: 'Notification issued', object: 'Objection raised', resolve: 'Objection resolved',
  award: 'Award declared', pay: 'Payment recorded', reverse: 'Payment reversed',
  rehabilitate: 'Benefits delivered', hold: 'Stay placed', release: 'Stay released',
  possess: 'Possession recorded', close: 'Case closed', upload: 'Document uploaded',
  consult: 'Proceedings recorded', hearing: 'Hearing recorded', handover: 'Handover confirmed',
  extend: 'Target extended', failed: 'Transfer failed', tender: 'Tender recorded', deposit: 'Deposit recorded',
}
const stamp = (value: string) => date(value) + ', ' + new Date(value).toLocaleTimeString('en-IN', {
  hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata'
}) + ' IST'
const scope = (project: Project, id?: string) => {
  const match = project.parcels.find(p => p.id === id)
  return match ? match.village + ' · ' + match.survey : id ? 'Earlier parcel schedule' : 'Entire case'
}

function Decision({ change, project }: { change: Change; project: Project }) {
  const file = project.documents.find(item => item.id === change.fileId)
  const proposal = change.proposal
  return <>
    {change.surveyorName && <p>Survey responsibility · {change.surveyorName}</p>}
    {change.occurredOn && <p>Event date · {date(change.occurredOn)}</p>}
    {change.due && <p>{change.action === 'return' ? 'Correction due' : 'Revised target'} · {date(change.due)}</p>}
    {change.treasuryRef && <p>{change.treasuryRef} · Recipient {change.recipient}
      {change.priorRef && ' · Reverses ' + change.priorRef}</p>}
    {change.familyCode && <p>{change.familyCode} · {change.benefit}</p>}
    {change.assessment && <details className="cw-detail">
      <summary>Proceedings</summary>
      <p>Impact assessment · {change.assessment}</p>
      <p>Consultation · {change.consultation}</p>
      <p>Consent · {change.consent}</p>
    </details>}
    {proposal && <details className="cw-detail">
      <summary>Submitted details · {proposal.parcels.length} parcels</summary>
      <p>{proposal.name} · {proposal.sector} · {proposal.agency}</p>
      <p>{proposal.purpose}</p>
      <p>{proposal.district}, {proposal.state} · Target {date(proposal.due)}</p>
      {proposal.parcels.map((p,i) => <p key={i}>{p.village} · {p.survey} · {number(p.area,4)} ha
        {p.ulpin && ' · ' + p.ulpin} · {number(p.families)} affected · {number(p.displaced)} displaced</p>)}
    </details>}
    {file && <small>Evidence · {file.name} · v{file.version}</small>}
  </>
}

function Activity({ project }: { project: Project }) {
  return <section className="cw-card cw-stack">
    <h2>Case history</h2>
    <ol className="cw-timeline">
      {project.history.map((change, index) => <li key={index}>
        <div className="cw-bar"><h3>{events[change.action]}</h3><small>{stamp(change.at)}</small></div>
        <p>{change.userName && change.userName + ' · '}{change.actor} · {scope(project, change.parcelId)}</p>
        {change.amount != null && <b>{change.action !== 'rehabilitate' ? money(change.amount) : change.ruleVersion ?
          change.amount ? 'Family entitlement complete' : 'Partial delivery' : change.amount + ' families'}</b>}
        {change.note && <div className="cw-line">{change.note}</div>}
        <Decision change={change} project={project}/>
      </li>)}
    </ol>
    {!project.history.length && <p>No events recorded for this case.</p>}
  </section>
}

function Documents({ project, actor }: { project: Project; actor: CaseProps['actor'] }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function download(item: Evidence) {
    setError('')
    setBusy(true)
    try { await downloadEvidence(project.id, item, actor) }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not download this version.') }
    finally { setBusy(false) }
  }
  return <section className="cw-card cw-stack">
    <div className="cw-bar"><h2>Document library</h2><span className="cw-badge">{project.documents.length} files</span></div>
    <CaseNotice message={error}/>
    {!project.documents.length && <div className="cw-empty">
      <FolderOpen size={32} strokeWidth={1.5}/><h3>No documents available</h3>
      <p>Only versions your role can access appear here.</p>
    </div>}
    {project.documents.map(item => <div className="cw-inset cw-stack compact" key={item.id}>
      <div className="cw-bar"><h3><FileText size={17}/>{item.name}</h3><span className="cw-badge">v{item.version}</span></div>
      <p>{scope(project, item.parcelId)} · {Math.ceil(item.size / 1024)} KB</p>
      <small>{item.userName && item.userName + ' · '}{item.actor} · {stamp(item.at)}</small>
      <details><summary>File checksum</summary><code>{item.hash}</code></details>
      <button type="button" className="cw-link" disabled={busy} onClick={() => download(item)}><Download size={15}/>Download v{item.version}</button>
    </div>)}
  </section>
}

function Settlement({ parcel }: { parcel: Parcel }) {
  const rows = parcel.transactions ?? []
  const links = parcel.familyLinks ?? []
  return <>
    {!!links.length && <details className="cw-detail">
      <summary>Family entitlements · {links.length} linked</summary>
      {links.map(f => <div key={f.code} className="cw-record">
        <div className="cw-bar"><b>{f.code}</b><small>{f.displaced ? 'Displaced' : 'Affected'}{!f.primary && ' · Shared'}</small></div>
        {f.benefits.length ? f.benefits.map(benefit =>
          <p key={benefit}>{benefit} · {f.delivered?.includes(benefit) ? 'Delivered' : 'Pending'}</p>
        ) : <p>No benefits assigned</p>}
      </div>)}
      <small>Shared families count once. Record delivery on the first linked parcel.</small>
    </details>}
    {!!parcel.allocations?.length && <details className="cw-detail">
      <summary>Award recipients · {parcel.allocations.length}</summary>
      {parcel.allocations.map(a => {
        const paid=rows.filter(t => t.recipient === a.recipient).reduce((n,t) =>
          n + (t.action === 'pay' ? t.amount : t.action === 'reverse' ? -t.amount : 0), 0)
        return <div key={a.recipient} className="cw-record">
          <div className="cw-bar"><b>{a.recipient}</b><span>{money(a.amount)}</span></div>
          <p>{money(paid)} paid · {money(a.amount-paid)} due</p>
        </div>
      })}
    </details>}
    {!!rows.length && <details className="cw-detail">
      <summary>Treasury history · {rows.length} entries</summary>
      {rows.slice().reverse().map(tx => <div key={tx.treasuryRef} className="cw-record">
        <div className="cw-bar"><b>{events[tx.action]}</b><span>{money(tx.amount)}</span></div>
        <p>{date(tx.occurredOn)} · {tx.recipient} · {tx.treasuryRef}{tx.priorRef && ' · Reverses ' + tx.priorRef}</p>
      </div>)}
      <small>Only confirmed payments less reversals count toward settlement.</small>
    </details>}
  </>
}

function ParcelPanel({ project, parcel, select }: { project: Project; parcel: Parcel; select: (id: string) => void }) {
  const [expanded, setExpanded] = useState(false)
  const step = project.stage === 'Approved' || project.stage === 'Closed' ? stages.indexOf(parcel.step) : -1
  const { gps } = parcel
  const dates = [gps?.time, parcel.notifiedAt, parcel.awardedAt, undefined, parcel.possessedAt]
  const handover = !!project.ruleVersion && !!parcel.possessedAt && !parcel.handoverAt
  const status = (item: Parcel) => project.ruleVersion && item.possessedAt && !item.handoverAt ? 'Handover due' : parcelStatus(project,item)
  return <section className="cw-card cw-stack">
    <div className="cw-bar">
      <h2>Land parcels</h2>
      <button type="button" className="cw-link" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Hide schedule' : 'View schedule'}<ChevronDown size={16}/>
      </button>
    </div>
    {expanded && <div className="cw-schedule">
      {project.parcels.map(p => <button key={p.id} className={p.id === parcel.id ? 'selected' : ''} onClick={() => { select(p.id); setExpanded(false) }}>
        <span><b>{p.village} · {p.survey}</b><small>{number(p.area,4)} ha</small></span>
        <span className="cw-badge">{status(p)}</span>
      </button>)}
    </div>}
    <label>Selected parcel
      <select value={parcel.id} onChange={e => select(e.target.value)}>
        {project.parcels.map(p => <option key={p.id} value={p.id}>{p.village} · {p.survey} — {status(p)}</option>)}
      </select>
    </label>
    <div className="cw-progress">
      {stages.slice(0,5).map((s,i) => <div key={s} className={i < step ? 'done' : i === step ? 'current' : ''}>
        <span>{i < step ? <Check size={13}/> : i+1}</span>
        <div>{s}{dates[i] && <small>{date(dates[i]!)}</small>}</div>
      </div>)}
    </div>
    <dl className="cw-facts">
      <div><dt>Survey number</dt><dd>{parcel.survey}</dd></div>
      {parcel.surveyorName && <div><dt>Assigned surveyor</dt><dd>{parcel.surveyorName}</dd></div>}
      <div><dt>Parcel area</dt><dd>{number(parcel.area,4)} ha</dd></div>
      {parcel.ulpin && <div><dt>ULPIN</dt><dd>{parcel.ulpin}</dd></div>}
      <div><dt>Affected families</dt><dd>{number(parcel.families)}</dd></div>
      <div><dt>Displaced families</dt><dd>{number(parcel.displaced)}</dd></div>
      <div><dt>R&R delivered</dt><dd>{number(parcel.settled)} of {number(parcel.entitled ?? parcel.displaced)} due</dd></div>
      <div><dt>Assessed</dt><dd>{money(parcel.assessed)}</dd></div>
      <div><dt>Paid</dt><dd>{money(parcel.paid)}</dd></div>
      {!!parcel.tendered && <div><dt>Tendered</dt><dd>{money(parcel.tendered)}</dd></div>}
      {!!parcel.deposited && <div><dt>Deposited</dt><dd>{money(parcel.deposited)}</dd></div>}
      {!!parcel.failed && <div><dt>Failed attempts</dt><dd>{money(parcel.failed)}</dd></div>}
      {parcel.consultedAt && <div><dt>Proceedings recorded</dt><dd>{date(parcel.consultedAt)}</dd></div>}
      {parcel.boundary && <div><dt>Boundary source</dt><dd>{parcel.boundary.source} · {date(parcel.boundary.asOf)}</dd></div>}
      {handover && <div><dt>Agency handover</dt><dd>Awaiting confirmation</dd></div>}
      {parcel.handoverAt && <div><dt>Handover confirmed</dt><dd>{date(parcel.handoverAt)}</dd></div>}
      {gps && <div><dt>Field GPS</dt><dd>{gps.lat != null && gps.lng != null ?
        [gps.lat.toFixed(6), gps.lng.toFixed(6)].join(', ') + (gps.accuracy != null ? ' ± ' + Math.round(gps.accuracy) + ' m' : '') : 'No coordinates'}</dd></div>}
    </dl>
    <Settlement key={parcel.id} parcel={parcel}/>
  </section>
}

type Props = CaseProps & { project: Project; parcelId?: string; section?: string }
export function CaseDetail(props: Props) {
  const { project, parcelId, section, actor, switchActor, execute, back } = props
  const [panel, setPanel] = useState(section || 'parcels')
  const [selected, setSelected] = useState(parcelId)
  const [correcting, setCorrecting] = useState(false)
  const [success, setSuccess] = useState('')
  useEffect(() => {
    if (!success) return
    const timer = window.setTimeout(() => setSuccess(''), 3500)
    return () => window.clearTimeout(timer)
  }, [success])
  if (correcting && project.stage === 'Returned') return <NewProposal {...props} correction={project} back={() => setCorrecting(false)} onCorrected={() => setCorrecting(false)}/>
  const { parcels } = project
  const needsHandover = (p: Parcel) => !!project.ruleVersion && !!p.possessedAt && !p.handoverAt
  const parcel = parcels.find(p => p.id === selected) || (actor === 'Agency' && parcels.find(needsHandover)) ||
    parcels.find(p => p.step !== 'Complete') || parcels.find(needsHandover) || parcels[0]
  const sum = (key: 'area' | 'paid' | 'families') => parcels.reduce((s,p) => s + p[key], 0)
  const metrics = [
    { label: 'Proposed area', value: number(sum('area'),4) + ' ha', icon: Layers3 },
    { label: 'In possession', value: number(parcels.reduce((s,p) => s+(p.possessedAt ? p.area : 0),0),4) + ' ha', icon: Landmark },
    { label: 'Paid', value: shortMoney(sum('paid')), icon: ReceiptIndianRupee },
    { label: 'Affected families', value: number(sum('families')), icon: UsersRound },
  ]
  const tabs = [
    { id: 'parcels', label: 'Parcels', count: parcels.length, icon: Layers3 },
    { id: 'documents', label: 'Documents', count: project.documents.length, icon: FileText },
    { id: 'history', label: 'History', count: project.history.length, icon: History },
  ]
  return <div className="cw cw-stack">
    <div className="cw-heading">
      <div className="cw-bar">
        <button type="button" className="cw-link" onClick={back}><ChevronLeft size={16}/>Back</button>
        <small>{project.id} · {project.sector}</small>
      </div>
      <div className="cw-bar"><h1>{project.name}</h1><span className="cw-badge">{project.stage}</span></div>
      <div className="cw-meta">
        <span><MapPin size={15}/>{project.district}, {project.state}</span>
        <span><Building2 size={15}/>{project.agency}</span>
        <span><CalendarDays size={15}/>Due {date(project.due)}</span>
        {project.originalDue && project.originalDue !== project.due && <span>Original target {date(project.originalDue)}</span>}
        {project.correctionDue && <span className="cw-badge">Correction due {date(project.correctionDue)}</span>}
      </div>
    </div>
    <div className="cw-card cw-metrics">
      {metrics.map(({ label, value, icon: Icon }) => <div key={label}>
        <p><Icon size={16}/>{label}</p>
        <b>{value}</b>
      </div>)}
    </div>
    <div className="cw-tabs">
      {tabs.map(({ id, label, count, icon: Icon }) =>
        <button type="button" key={id} aria-pressed={panel === id} onClick={() => setPanel(id)}>
          <Icon size={16}/>{label}<span>{count}</span>
        </button>)}
    </div>
    <CaseNotice success message={success}/>
    <div className="cw-layout">
      <div className="cw-stack">
        {panel === 'history' ? <Activity project={project}/> : panel === 'documents' ? <Documents project={project} actor={actor}/> :
          <ParcelPanel project={project} parcel={parcel} select={setSelected}/>}
        <section className="cw-card cw-stack compact">
          <h3>Project purpose</h3><p>{project.purpose}</p>
          <small>Submitted {date(project.created)} · Last updated {stamp(project.updated)}</small>
        </section>
      </div>
      <aside className="cw-stack cw-aside">
        <div className="cw-card cw-stack">
          {panel === 'history' ? <>
            <h3>Audit record</h3>
            <p>Each event records the officer’s role, decision and time. File versions appear in the document library.</p>
            {project.ruleVersion && <small>Workflow rules · {project.ruleVersion}</small>}
            <button type="button" className="cw-btn secondary" onClick={() => setPanel('documents')}>View documents</button>
          </> : !isDemo() && panel === 'documents' && ['National','Auditor','State'].includes(actor) ?
            <><h3>Read-only access</h3><p>Only authorised case officers can add evidence.</p></> :
            <CaseActions key={project.id + ':' + parcel.id + ':' + panel}
              project={project} parcel={parcel} actor={actor} switchActor={switchActor} execute={execute}
              upload={panel === 'documents'} correct={() => setCorrecting(true)} saved={setSuccess}/>}
        </div>
        {panel !== 'history' && project.history[0] && <div className="cw-card cw-stack compact">
          <h3><History size={17}/>Latest update</h3>
          <p>{events[project.history[0].action]} by {project.history[0].userName || actors[project.history[0].actor][1].toLowerCase()}</p>
          <small>{stamp(project.history[0].at)}</small>
          <button type="button" className="cw-link" onClick={() => setPanel('history')}>View history</button>
        </div>}
      </aside>
    </div>
  </div>
}
