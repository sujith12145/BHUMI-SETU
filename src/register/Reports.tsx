import { useEffect, useState, type FormEvent } from 'react'
import { Bookmark, ChartColumn, Check, Columns3, Download, Printer, Trash2, X } from 'lucide-react'
import { saveBlob } from './api'
import { currentUser, isDemo, requestJSON } from './session'
import { number, percent, summarise, today } from './data'
import type { Project } from './model'
import type { Navigation } from './Overview'
import './Reports.css'

const dayIST = (iso: string) => new Date(Date.parse(iso) + 19800000).toISOString().slice(0, 10)
const rate = (n: number, d: number) => d ? percent(n, d) : null
const reviewActions = new Set(['approve','return','reject'])

function timings(rows: Project[], cutoff: string) {
  const hours: number[] = []
  let returns=0, correctionsDue=0, correctedOnTime=0, missingDeadline=0, extensions=0
  for (const p of rows) {
    let reviewed=false
    let pending=''
    // Events arrive most recent first. Pair each return with its own revision.
    for (let i=p.history.length-1;i>=0;i--) {
      const e=p.history[i]
      if (!reviewed && reviewActions.has(e.action)) {
        const elapsed=Date.parse(e.at)-Date.parse(p.created)
        if (elapsed>=0) hours.push(elapsed/3600000)
        reviewed=true
      }
      if (e.action==='extend') extensions++
      if (e.action==='return') {
        returns++
        pending=e.due||''
        if (!pending) missingDeadline++
        else if (pending<=cutoff) correctionsDue++
      } else if (e.action==='resubmit'&&pending) {
        if (pending<=cutoff&&dayIST(e.at)<=pending) correctedOnTime++
        pending=''
      }
    }
  }
  hours.sort((a,b)=>a-b)
  const middle=Math.floor(hours.length/2)
  const reviewHours=hours.length?(hours[middle]+hours[Math.floor((hours.length-1)/2)])/2:null
  return {reviewed:hours.length,reviewHours,returns,correctionsDue,correctedOnTime,missingDeadline,extensions}
}

function measures(rows: Project[], cutoff: string) {
  const totals = summarise(rows)
  const live = rows.filter(p => p.stage !== 'Rejected')
  const due = live.filter(p => p.due <= cutoff)
  const onTime = due.filter(p => {
    const close = p.history.find(h => h.action === 'close')
    return close && dayIST(close.at) <= p.due
  }).length
  const timing=timings(rows,cutoff)
  return {
    projects: rows.length,
    submitted: rows.filter(p => p.stage === 'Submitted').length,
    ...totals,
    acquiredPct: rate(totals.acquired, totals.proposed),
    possessionPct: rate(totals.possession, totals.proposed),
    outstanding: totals.assessed - totals.paid,
    paidPct: rate(totals.paid, totals.assessed),
    pending: totals.entitled - totals.settled,
    settledPct: rate(totals.settled, totals.entitled),
    ...timing,
    milestonePct: rate(onTime + timing.correctedOnTime, due.length + timing.correctionsDue),
    due: due.length,
    overdue: due.filter(p => p.stage !== 'Closed' && p.due < cutoff).length,
    onTime, onTimePct: rate(onTime, due.length),
    closed: live.filter(p => p.stage === 'Closed').length,
  }
}
type Key = keyof ReturnType<typeof measures>
const labels: Record<Key, string> = {
  projects: 'Projects', submitted: 'Submitted', parcels: 'Parcels', proposed: 'Proposed (ha)',
  notifications: 'Notices', notified: 'Notified (ha)', awards: 'Awards', acquired: 'Acquired (ha)',
  acquiredPct: 'Acquired (%)', possession: 'Possession (ha)', possessionPct: 'Possession (%)',
  assessed: 'Assessed (₹)', paid: 'Paid (₹)', outstanding: 'Outstanding (₹)', paidPct: 'Paid (%)',
  tendered: 'Tendered (₹)', deposited: 'Deposited (₹)', failed: 'Failed attempts (₹)', entitled: 'R&R entitled',
  families: 'Affected', displaced: 'Displaced', settled: 'R&R delivered', pending: 'R&R pending',
  settledPct: 'R&R (%)', due: 'Due to date', onTime: 'On time', onTimePct: 'On time (%)',
  overdue: 'Overdue', closed: 'Closed',
  reviewed: 'Decisions', reviewHours: 'Median first review (h)', returns: 'Returns', correctionsDue: 'Corrections due',
  correctedOnTime: 'Corrected on time', missingDeadline: 'Missing return dates', extensions: 'Extensions',
  milestonePct: 'Milestones on time (%)',
}
const fields = Object.keys(labels) as Key[]
const presets: Record<string, Key[]> = {
  Land: ['projects', 'proposed', 'notified', 'acquired', 'possession', 'possessionPct'],
  Compensation: ['awards', 'assessed', 'paid', 'outstanding', 'paidPct','tendered','deposited','failed'],
  Families: ['families', 'displaced', 'entitled', 'settled', 'pending', 'settledPct'],
  Deadlines: ['projects', 'submitted', 'due', 'onTime', 'overdue', 'onTimePct'],
  Scrutiny: ['reviewed','reviewHours','returns','correctionsDue','correctedOnTime','missingDeadline','extensions','milestonePct'],
}
const groups = ['State', 'District', 'Project'] as const
const stages = ['Submitted','Returned','Approved','Closed','Rejected']
type Group = typeof groups[number]
type View = { group: Group; keys: Key[]; stage: string; agency: string; since: number }
type Saved = View & { name: string }
const initial: View = { group: 'State', keys: presets.Land, stage: '', agency: '', since: 0 }
const storageKey = 'bhumi.report.layouts.v1'

function validateSaved(stored: Saved[]): Saved[] {
  return stored.filter(v => v && typeof v.name === 'string' && typeof v.agency === 'string'
    && typeof v.stage === 'string' && groups.includes(v.group) && [0,30,90,365].includes(v.since)
    && Array.isArray(v.keys) && v.keys.length && v.keys.every(k => fields.includes(k)))
}
function readSaved(): Saved[] {
  if (!isDemo()) return []
  try { return validateSaved(JSON.parse(localStorage.getItem(storageKey) || '[]')) }
  catch { return [] }
}

function aggregate(rows: Project[], group: Group, day: string) {
  const grouped = new Map<string, Project[]>()
  for (const p of rows) {
    const id = group === 'State' ? p.state : group === 'District' ? JSON.stringify([p.state, p.district]) : p.id
    if (!grouped.has(id)) grouped.set(id, [])
    grouped.get(id)!.push(p)
  }
  return Array.from(grouped, ([id, cases]) => {
    const p = cases[0]
    const label = group === 'Project' ? p.name : group === 'District' ? p.district : p.state
    const sub = group === 'Project' ? [p.id,p.district+', '+p.state,'Target '+p.due,
      p.originalDue&&p.originalDue!==p.due&&'Original '+p.originalDue,
      p.correctionDue&&'Correction by '+p.correctionDue].filter(Boolean).join(' · ') : group === 'District' ? p.state : ''
    return { id, label, sub, project: p, data: measures(cases, day) }
  }).sort((a, b) => a.label.localeCompare(b.label) || a.sub.localeCompare(b.sub))
}

function csvCell(cell: string | number | null) {
  if (cell === null) return ''
  if (typeof cell === 'number') return String(+cell.toFixed(4))
  const plain = cell.replace(/[\r\n\t]/g, ' ')
  const safe = /^\s*[=+@\-＝＋＠－]/u.test(plain) ? "'" + plain : plain
  return '"' + safe.replace(/"/g, '""') + '"'
}

function Trend({ rows, day }: { rows: Project[]; day: string }) {
  const [focus, setFocus] = useState(-1)
  const months = Array.from({length: 6}, (_, i) => {
    const time = new Date(day)
    time.setUTCMonth(time.getUTCMonth() - 5 + i, 1)
    return {
      key: time.toISOString().slice(0, 7),
      name: time.toLocaleDateString('en-GB', { month: 'short', timeZone: 'UTC' }),
      title: time.toLocaleDateString('en-GB', { month: 'long', year:'numeric', timeZone: 'UTC' }),
      acquired: 0, possessed: 0,
    }
  })
  for (const p of rows) {
    if (p.stage === 'Rejected') continue
    for (const parcel of p.parcels) {
      if (parcel.awardedAt) {
        const m = months.find(m => m.key === dayIST(parcel.awardedAt!).slice(0, 7))
        if (m) m.acquired += parcel.area
      }
      if (parcel.possessedAt) {
        const m = months.find(m => m.key === dayIST(parcel.possessedAt!).slice(0, 7))
        if (m) m.possessed += parcel.area
      }
    }
  }
  const max = Math.max(0.0001, ...months.flatMap(m => [m.acquired, m.possessed]))
  const display = months[focus] || months.reduce((acc,m) => ({
    acquired: acc.acquired + m.acquired, possessed: acc.possessed + m.possessed,
  }), { acquired: 0, possessed: 0 })
  return <section className="bs-card mis-trend" aria-label="Monthly recorded land activity">
    <div>
      <h2><ChartColumn size={18}/>Land activity</h2>
      <p>{focus < 0 ? 'Six months through ' + months[5].title : months[focus].title}</p>
      <span><i/>Acquired <strong>{number(display.acquired, 4)} ha</strong></span>
      <span><i/>Possession <strong>{number(display.possessed, 4)} ha</strong></span>
    </div>
    <div className="mis-chart" onMouseLeave={()=>setFocus(-1)}>
      {months.map((m, i) => {
        const hint = m.key + ' · ' + number(m.acquired,4) + ' ha acquired · ' + number(m.possessed,4) + ' ha in possession'
        return <button key={m.key} aria-label={hint} title={hint} onMouseEnter={()=>setFocus(i)}
          onClick={()=>setFocus(i)} onFocus={()=>setFocus(i)} onBlur={()=>setFocus(-1)}>
          <span><i style={{height:m.acquired / max * 100 + '%'}}/><i style={{height:m.possessed / max * 100 + '%'}}/></span>
          {m.name}
        </button>
      })}
    </div>
  </section>
}

export function Reports({ rows, region, open, sector, district }: Navigation & {sector?: string; district?: string}) {
  const [view, set] = useState<View>(initial)
  const [saved, setSaved] = useState(readSaved)
  const [saving, setSaving] = useState(false)
  const [choosing, setChoosing] = useState(false)
  const [message, tell] = useState('')
  const [ready,setReady]=useState(isDemo)
  const [pending,setPending]=useState(false)
  const [exportError,setExportError]=useState('')
  const [name, setName] = useState('')
  const [selected, setSelected] = useState('')
  const user=currentUser()
  const source=isDemo()?'BhumiSetu demo register':'BhumiSetu register'
  useEffect(()=>{
    if(isDemo())return
    let cancelled=false
    requestJSON<{reports:Saved[]}>('/api/v1/preferences').then(data=>{
      if(cancelled)return
      setSaved(validateSaved(data.reports))
      setReady(true)
    }).catch(()=>{if(!cancelled)tell('Saved reports could not load. Reopen Reports to retry.')})
    return ()=>{cancelled=true}
  },[user?.id])
  const {group, keys, stage, agency, since} = view
  const day = today()
  const start = new Date(Date.parse(day) - Math.max(0, since - 1) * 86400000).toISOString().slice(0,10)
  const scoped = rows.filter(p => (!stage || p.stage === stage) && (!agency || p.agency === agency)
    && (!since || dayIST(p.created) >= start))
  const entries = aggregate(scoped, group, day)
  const totals = measures(scoped, day)
  const agencies = [...new Set([...rows.map(p => p.agency), agency])].filter(Boolean).sort()
  const preset = Object.keys(presets).find(k => presets[k].join() === keys.join())
  const update = (patch: Partial<View>) => {
    set({...view, ...patch})
    setSelected('')
    tell('')
  }
  const save = async (entries: Saved[], text: string) => {
    if(pending||!ready)return false
    setPending(true)
    try {
      if(isDemo())localStorage.setItem(storageKey, JSON.stringify(entries))
      else await requestJSON('/api/v1/preferences',{reports:entries})
      setSaved(entries)
      tell(text)
      return true
    } catch(error) {
      tell(error instanceof Error?error.message:'Could not save changes. Try again.')
      return false
    } finally { setPending(false) }
  }
  async function store(e:FormEvent) {
    e.preventDefault()
    const title = name.trim()
    if (!title) return tell('Enter a report name.')
    if (saved.some(v => v.name.toLowerCase() === title.toLowerCase())) return tell('That name is in use. Choose another name.')
    if(await save([...saved,{ ...view, name: title }], isDemo()?'Saved on this device.':'Saved to your account.')) {
      setSaving(false); setName(''); setSelected(title)
    }
  }
  const scope = [region || user?.state || 'All India', district||user?.district, sector, agency||user?.agency, stage, since ? 'Submitted since ' + start : 'All submission dates'].filter(Boolean).join(' · ')
  const lastChange = scoped.reduce((last, p) => p.updated > last ? p.updated : last, '')
  const updated = lastChange && new Date(lastChange).toLocaleString('en-GB', {timeZone:'Asia/Kolkata', dateStyle:'medium',timeStyle:'short'}) + ' IST'
  async function performExport(format:'report.csv'|'report.print') {
    setExportError('')
    try {
      if(!isDemo()){
        await requestJSON('/api/v1/export',{format,count:entries.length})
        if(currentUser()?.id!==user?.id)return
      }
      if(format==='report.print')window.print()
      else exportCsv()
    } catch(error){setExportError(error instanceof Error?error.message:'Could not start the export. Try again.')}
  }
  function exportCsv() {
    const detail = group === 'Project'
    const columns = detail ? ['Project', 'Case ID', 'District', 'State', 'Agency', 'Sector', 'Stage', 'Target date','Original target','Correction deadline']
      : group === 'District' ? ['District','State'] : ['State']
    const records = [
      [...columns, ...keys.map(k=>labels[k]), 'Cut-off (IST)', 'Last register change (IST)', 'Filters', 'Source'],
      ...entries.map(({label,project:p,data})=>[
        ...detail ? [label,p.id,p.district,p.state,p.agency,p.sector,p.stage,p.due,p.originalDue||p.due,p.correctionDue||''] : group === 'District' ? [label,p.state] : [label],
        ...keys.map(k=>data[k]), day, updated, scope, source,
      ]),
    ]
    const csv = records.map(row=>row.map(csvCell).join(',')).join('\r\n')
    saveBlob('BhumiSetu-' + group + '-' + day + '.csv', new Blob(['\uFEFF', csv], {type:'text/csv;charset=utf-8'}))
  }
  function table(columns: Key[], printing = false) {
    const cells = (data: ReturnType<typeof measures>) => columns.map(k=>
      <td key={k}>{data[k] === null ? '—' : number(data[k], 4)}</td>)
    return <div className={'bs-tablewrap ' + (printing ? 'mis-print' : 'mis-screen')}>
      <table aria-label={group + ' totals for ' + scope}>
        <thead><tr><th scope="col">{group}</th>{columns.map(k => <th key={k} scope="col">{labels[k]}</th>)}</tr></thead>
        <tbody>
          <tr className="mis-total"><td>Total</td>{cells(totals)}</tr>
          {entries.map(item => <tr key={item.id}>
            <td>{group === 'Project' && !printing
              ? <button onClick={()=>open(item.id)}>{item.label}</button> : item.label}
              {item.sub && <small>{item.sub}</small>}</td>
            {cells(item.data)}
          </tr>)}
        </tbody>
      </table>
    </div>
  }
  return <div className="bs-mis">
    <section className="bs-card mis-controls mis-screen">
      <div className="bs-cardtop">
        <h2>Report builder</h2>
        <select className="bs-selector" disabled={!ready||pending} aria-label="Saved views" value={selected} onChange={e=>{
          const item = saved.find(v=>v.name===e.target.value)
          set(item || initial); setSelected(item?.name || ''); tell(''); setSaving(false)
        }}>
          <option value="">{saved.length ? 'Saved views' : 'Default view'}</option>
          {saved.map(v=><option key={v.name}>{v.name}</option>)}
        </select>
        {selected && <button className="bs-btn" disabled={pending} aria-label="Delete saved view" title="Delete saved view" onClick={async()=>{
          if (window.confirm('Delete the saved view “'+selected+'”?') &&
              await save(saved.filter(v=>v.name!==selected), 'Saved view deleted.')) setSelected('')
        }}><Trash2 size={15}/></button>}
        <button className="bs-btn" disabled={!ready||pending} onClick={()=>{setSaving(!saving); tell('')}}><Bookmark size={15}/>Save view</button>
      </div>
      {saving && <form onSubmit={store}>
        <input maxLength={55} placeholder="Name this report" aria-label="Report name" required value={name} onChange={e=>setName(e.target.value)}/>
        <button className="bs-btn bs-primary" disabled={pending}><Check size={15}/>Save</button>
        <button className="bs-btn" type="button" aria-label="Cancel" onClick={()=>setSaving(false)}><X size={16}/></button>
        <small>Save this layout and report filters {isDemo()?'on this device':'to your account'}. Workspace filters still apply.</small>
      </form>}
      {message && <p role="status" className="mis-message">{message}</p>}
      <div className="mis-filters">
        <label>Group by<select className="bs-selector" value={group} onChange={e=>update({group:e.target.value as Group})}>
          {groups.map(g=><option key={g}>{g}</option>)}</select></label>
        <label>Requiring agency<select className="bs-selector" value={agency} onChange={e=>update({agency:e.target.value})}>
          <option value="">All agencies</option>{agencies.map(a=><option key={a}>{a}</option>)}</select></label>
        <label>Submission date<select className="bs-selector" value={since} onChange={e=>update({since:Number(e.target.value)})}>
          <option value={0}>All dates</option>{[30,90,365].map(n=><option key={n} value={n}>Last {n} days</option>)}</select></label>
        <label>Current stage<select className="bs-selector" value={stage} onChange={e=>update({stage:e.target.value})}>
          <option value="">All stages</option>{stages.map(s=><option key={s}>{s}</option>)}</select></label>
      </div>
      <div className="mis-presets">
        {Object.entries(presets).map(([key, fields])=><button key={key} aria-pressed={key===preset}
          onClick={()=>update({keys:fields})}>{key}</button>)}
        <button aria-expanded={choosing} aria-pressed={!preset} onClick={()=>setChoosing(!choosing)}>
          <Columns3 size={15}/>Columns ({keys.length})</button>
      </div>
      {choosing && <div className="mis-columns">
        {fields.map(k=><label key={k}><input type="checkbox" checked={keys.includes(k)} disabled={keys.length===1 && keys.includes(k)}
          onChange={e=>update({keys:e.target.checked ? [...keys,k] : keys.filter(c=>c!==k)})}/>{labels[k]}</label>)}
      </div>}
    </section>
    {!!entries.length && <Trend rows={scoped} day={day}/>}
    <section className="bs-card mis-results">
      <div className="bs-cardtop">
        <h2>{selected || (preset || 'Custom report') + ' by ' + group.toLowerCase()}</h2>
        <button className="bs-btn mis-screen" disabled={!entries.length} onClick={()=>performExport('report.print')}><Printer size={16}/>Print / PDF</button>
        <button className="bs-btn bs-primary mis-screen" disabled={!entries.length} onClick={()=>performExport('report.csv')}><Download size={16}/>Export CSV</button>
      </div>
      {exportError&&<p className="mis-message mis-screen" role="alert">{exportError}</p>}
      <div className="mis-meta">
        <strong>{number(scoped.length)} {scoped.length === 1 ? 'project' : 'projects'}</strong> · {scope} · Cut-off {day} IST
        <small>{source}{updated && ' · Latest change ' + updated}</small>
      </div>
      {!entries.length ? <div className="bs-empty">No matching projects. Try a different agency, date or stage.</div> : <>
        {table(keys)}
        {Array.from({length:Math.ceil(keys.length/6)},(_,i)=><div key={i} className="mis-print mis-sheet">{table(keys.slice(i*6, i*6+6),true)}</div>)}
        <p className="mis-caption">Submitted counts proposals awaiting scrutiny. Land, financial and family totals exclude rejected cases.
          Acquisition starts at award. Payments are net of reversals. R&amp;R counts families who received all benefits due.
          On-time closure includes unfinished cases due by the cut-off. A dash means the measure is unavailable.
          {keys.some(k=>['tendered','deposited','failed'].includes(k))&&' Tenders, deposits and failed attempts are cumulative and may overlap.'}
          {keys.some(k=>presets.Scrutiny.includes(k))&&' First review measures elapsed hours from submission to the first approval, rejection or return. Milestone adherence counts timely corrections and closures over all such deadlines due, including overdue work. Undated returns are reported separately.'}
        </p>
      </>}
    </section>
  </div>
}

