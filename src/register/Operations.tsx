import { useMemo, useState } from 'react'
import { Search, ChevronLeft, ChevronRight, Info } from 'lucide-react'
import { LandMap } from './LandMap'
import { Reports } from './Reports'
import type { Navigation } from './Overview'
import type { Actor, Change, Project, Parcel } from './model'
import { date, dueDays, entitled, money, nextDue, number, shortMoney, summarise, warnings } from './data'
import { currentUser, isDemo } from './session'
import { DelayReview } from './DelayReview'

type Entry={project:Project; parcel?:Parcel; fields:string[]; category:string; section?:string; priority?:number}
const screens:Record<string,string[]> = {
  families:['Village / Survey','Affected','Displaced','Entitled','Fully served','Status'],
  finance:['Village / Survey','Assessed','Paid','Balance','Tendered','Deposited','Failed attempts','Status'],
  field:['Village / Survey','Area','Coordinates','Captured','Status'],
  documents:['File','Version','Size','Uploaded','Officer'],
  history:['Event','Officer','Recorded at (IST)','Details'],
  alerts:['Reason','Next deadline','Estimate','Priority']
}
const labels:Record<Change['action'],string>={
  assign:'Survey assignment',
  submit:'Submission',approve:'Approval',return:'Correction requested',resubmit:'Resubmission',reject:'Rejection',
  survey:'Field survey',notify:'Notification issued',object:'Objection',resolve:'Objection resolved',award:'Award declared',
  pay:'Payment',reverse:'Reversal',rehabilitate:'R&R delivery',hold:'Stay placed',release:'Stay released',
  possess:'Possession',close:'Closure',upload:'Evidence added',consult:'Proceedings recorded',hearing:'Objection hearing',
  handover:'Handover confirmed',extend:'Target extended',failed:'Failed transfer',tender:'Tender',deposit:'Deposit',
}
const officer=(e:{actor:Actor;userName?:string})=>e.userName?e.userName+' · '+e.actor:e.actor
const projectTime=(p:Project)=>Math.ceil((Date.parse(p.updated)-Date.parse(p.created))/86400000)
function entries(page:string,rows:Project[],alerts:Project[]):Entry[]{
  if(page==='documents')return rows.flatMap(p=>p.documents.map(f=>({
    project:p,parcel:p.parcels.find(t=>t.id===f.parcelId),category:f.actor,section:'documents',
    fields:[f.name,'v'+f.version,Math.max(1,Math.ceil(f.size/1024))+' KB',date(f.at),officer(f)],priority:Date.parse(f.at)
  }))).sort((a,b)=>b.priority-a.priority)
  if(page==='history')return rows.flatMap(p=>p.history.map(e=>({
    project:p,category:labels[e.action],priority:Date.parse(e.at),section:'history',
    fields:[labels[e.action],officer(e),date(e.at)+' · '+new Date(e.at).toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata'}),
      [e.amount?e.action==='rehabilitate'?e.amount+(e.amount===1?' family':' families'):money(e.amount):'',
        e.due&&'Due '+date(e.due),e.treasuryRef,e.note].filter(Boolean).join(' · ')||'—']
  }))).sort((a,b)=>b.priority-a.priority)
  if(page==='alerts'){
    const closed=rows.filter(p=>p.stage==='Closed').map(projectTime).sort((a,b)=>a-b)
    const median=closed.length<5?null:Math.round((closed[Math.floor(closed.length/2)]+closed[Math.floor((closed.length-1)/2)])/2)
    return alerts.map(p=>{
      const days=dueDays(p)
      const priority=days<0?'Overdue':days<15||p.parcels.some(t=>t.objection||t.hold)?'Urgent':'Follow up'
      const gap=median===null?null:median-Math.round((Date.parse(p.due)-Date.parse(p.created))/86400000)
      const estimate=days<0?-days+' days late':p.correctionDue?'Correction due':gap===null?'Insufficient data':gap>0?'At risk by '+gap+' days':'Within baseline'
      return {project:p,category:priority,fields:[warnings(p).join(' · '),date(nextDue(p)),estimate,priority]}
    })
  }
  return rows.filter(p=>page==='families'?p.stage!=='Rejected':p.stage==='Approved'||p.stage==='Closed').flatMap(project=>project.parcels.flatMap(parcel=>{
    const t=parcel, key=t.village+' / '+t.survey
    if(page==='finance'&&t.assessed===0)return []
    const category=page==='finance'?(t.paid===t.assessed?'Paid':t.paid?'Part paid':'Unpaid'):
      page==='families'?(!['Approved','Closed'].includes(project.stage)?'Provisional':t.pendingLinked?'Linked family pending':!entitled(t)?'No benefits due':t.settled===entitled(t)?'Delivered':'Pending'):
      !t.gps?t.step==='Survey'?'Awaiting survey':'Survey recorded':t.gps.lat===null?'No GPS':'Geo-tagged'
    const fields=page==='finance'?[key,money(t.assessed),money(t.paid),money(t.assessed-t.paid),money(t.tendered||0),money(t.deposited||0),money(t.failed||0),category]:
      page==='families'?[key,number(t.families),number(t.displaced),number(entitled(t)),number(t.settled),category]:
      [t.surveyorName?key+' · '+t.surveyorName:key,number(t.area,4)+' ha',t.gps?.lat!=null&&t.gps.lng!=null?t.gps.lat.toFixed(5)+', '+t.gps.lng.toFixed(5):'—',t.gps?date(t.gps.time):'—',category]
    return [{project,parcel,category,fields,priority:['Awaiting survey','Part paid','Pending','Unpaid'].includes(category)?1:0}]
  })).sort((a,b)=>b.priority-a.priority)
}

export function Operations(props:Navigation&{page:string;alerts:Project[];actor:Actor}){
  if(props.page==='map')return <LandMap {...props}/>
  if(props.page==='reports')return <Reports {...props}/>
  return <Ledger key={props.page} {...props}/>
}
function Ledger({rows,page,open,alerts}:Navigation&{page:string;alerts:Project[]}){
  const [search,setSearch]=useState('')
  const [category,setCategory]=useState('')
  const [offset,setOffset]=useState(0)
  const data=useMemo(()=>entries(page,rows,alerts),[page,rows,alerts])
  const filtered=data.filter(r=>(!category||category===r.category)&&[r.project.id,r.project.name,r.project.state,r.parcel?.ulpin,...r.fields].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  const pos=offset>=filtered.length?0:offset
  const t=summarise(page==='families'?rows:rows.filter(p=>['Approved','Closed'].includes(p.stage)))
  const restricted=!isDemo()&&!['Collector','Agency','Surveyor'].includes(currentUser()?.role||'')
  const waiting=data.filter(r=>r.category==='Awaiting survey').length
  const metrics: Record<string, Record<string,string|number>>={
    finance:{Assessed:shortMoney(t.assessed),Paid:shortMoney(t.paid),Outstanding:shortMoney(t.assessed-t.paid)},
    families:{'Affected families':number(t.families),'Displaced families':number(t.displaced),'R&R delivered':number(t.settled)+' / '+number(t.entitled)},
    field:{'Approved parcels':t.parcels,'Awaiting survey':waiting,[restricted?'Surveys recorded':'Geo-tagged']:restricted?t.parcels-waiting:data.filter(r=>r.category==='Geo-tagged').length}
  }
  return <>
    {metrics[page]&&<div className="bs-totals">{Object.entries(metrics[page]).map(([k,n])=><div key={k} className="bs-card">{k}<strong>{n}</strong></div>)}</div>}
    {page==='alerts'&&<><DelayReview rows={rows}/><div className="bs-note"><Info size={18}/> Estimates compare each target duration with the median completion time of closed projects in view. At least five are needed. Illustrative only, with no effect on approvals.</div></>}
    {page==='families'&&<div className="bs-note"><Info size={18}/> Counts include provisional proposals. Each family counts once per project. Delivery requires every benefit due to that family.</div>}
    {page==='field'&&restricted&&<div className="bs-note"><Info size={18}/> Your role can review survey progress. GPS details are restricted.</div>}
    {page==='finance'&&<div className="bs-note"><Info size={18}/> The balance deducts confirmed payments after reversals. Tender, deposit and failed transfer amounts are cumulative and may overlap.</div>}
    <section className="bs-card bs-list bs-ledger"><div className="bs-cardtop">
      <h2>{{finance:'Payment ledger',history:'Workflow events',documents:'Document library',families:'Family register',alerts:'Needs attention',field:'Survey schedule'}[page]}</h2><span className="bs-count">{number(filtered.length)}</span>
      <label className="bs-searchbox"><Search size={16}/><input placeholder="Search records" value={search} onChange={e=>{setSearch(e.target.value);setOffset(0)}}/></label>
      <select className="bs-selector" aria-label="Filter records" value={category} onChange={e=>{setCategory(e.target.value);setOffset(0)}}><option value="">Show all</option>{Array.from(new Set([...data.map(x=>x.category),category])).filter(Boolean).sort().map(k=><option key={k}>{k}</option>)}</select>
    </div>
    <div className="bs-tablewrap"><table><thead><tr><th>Project</th>{screens[page].map(k=><th key={k}>{k}</th>)}<th/></tr></thead>
      <tbody>{filtered.slice(pos,pos+14).map((r,i)=><tr key={i} onClick={()=>open(r.project.id,r.parcel?.id,r.section)}>
        <td><button className="bs-project"><span>{r.project.name}<small>{r.project.district} · {r.project.id}</small></span></button></td>
        {r.fields.map((f,j)=><td key={j} data-label={screens[page][j]} className={f.length>26?'bs-long':undefined}>{f}</td>)}<td><ChevronRight size={16}/></td>
      </tr>)}</tbody>
    </table></div>
    {!filtered.length&&<div className="bs-empty">No matching records in this view.</div>}
    {filtered.length>14&&<div className="bs-pager">{pos+1}–{Math.min(pos+14,filtered.length)} of {number(filtered.length)}<button aria-label="Previous page" disabled={!pos} onClick={()=>setOffset(pos-14)}><ChevronLeft size={16}/></button><button aria-label="Next page" disabled={pos+14>=filtered.length} onClick={()=>setOffset(pos+14)}><ChevronRight size={16}/></button></div>}
    </section>
  </>
}
