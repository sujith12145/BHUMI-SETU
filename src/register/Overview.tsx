import { useState, useMemo, useId, type CSSProperties } from 'react'
import { Flag, MapPinned, FileCheck2, HandCoins, Milestone, UserRoundCheck, Megaphone, BookCheck, CalendarCheck, CircleCheck } from 'lucide-react'
import { nextDue, today } from './data'
import { FolderKanban, LandPlot, Wallet, Users, Expand, ChevronRight, Route, TrainFront, Waves, Sun, Building2, Factory, Search, ChevronLeft, ArrowUpDown, ChartNoAxesCombined, Map, ChevronDown, ArrowRight } from 'lucide-react'
import { IndiaMap } from './IndiaMap'
import { number, shortMoney, percent, summarise, status, statusColors, date, sectors, mapValues } from './data'
import type { Project } from './model'

export interface Navigation {
  sector?:string;district?:string
  rows:Project[];context:Project[];region:string;setRegion:(region:string)=>void
  go:(page:string,filter?:string)=>void;open:(id:string,parcelId?:string,section?:string)=>void;filter:string
}
const icons=[Route,TrainFront,Waves,Sun,Building2,Factory]
function Trend({values}:{values:number[]}){
  const id=useId()
  const min=Math.min(...values,0), max=Math.max(...values,1)
  const pos=values.map((val,i)=>[i*86/(values.length-1),32-(val-min)/(max-min)*27])
  const path=pos.map(([x,y],i)=>{
    if(!i)return 'M0 '+y
    const [a,b]=pos[i-1],m=(a+x)/2
    return 'C'+m+' '+b+' '+m+' '+y+' '+x+' '+y
  }).join(' ')
  return <svg viewBox="0 0 86 38" className="bs-trend" aria-hidden="true">
    <defs><linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stopColor="currentColor" stopOpacity=".27"/><stop offset="100%" stopColor="currentColor" stopOpacity="0"/></linearGradient></defs>
    <path d={path+'L86 38 H0 Z'} fill={'url(#'+id+')'}/><path d={path} stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" fill="none"/>
  </svg>
}
// Group recorded activity into 30-day windows, oldest first.
function activity(rows:Project[]){
  const series=Array.from({length:14},()=>new Array<number>(12).fill(0))
  const now=Date.now()
  const record=(i:number,t:string,n:number)=>{
    const bucket=11-Math.max(0,Math.floor((now-Date.parse(t))/2592000000))
    if(bucket>=0)series[i][bucket]+=n
  }
  for(const p of rows) {
    record(0,p.created,1)
    if(p.stage==='Rejected')continue
    if(p.stage==='Closed')record(13,p.updated,1)
    if(p.due<=today())record(12,p.due,1)
    for(const t of p.parcels) {
      record(4,p.created,t.area)
      if(t.notifiedAt){record(5,t.notifiedAt,t.area);record(10,t.notifiedAt,1)}
      if(t.awardedAt){record(1,t.awardedAt,t.area);record(7,t.awardedAt,t.assessed);record(11,t.awardedAt,1)}
      if(t.possessedAt)record(6,t.possessedAt,t.area)
      record(8,p.created,t.displaced)
      record(3,p.created,t.families)
    }
    for(const e of p.history){
      if(e.action==='pay'||e.action==='reverse')record(2,e.at,(e.amount||0)*(e.action==='pay'?1:-1))
      if(e.action==='rehabilitate')record(9,e.at,e.amount||0)
    }
  }
  return series
}
function Metrics({rows,go,metrics}:Navigation&{metrics:string}){
  const t=summarise(rows)
  const values=activity(rows)
  const due=rows.filter(p=>p.stage!=='Rejected'&&p.due<=today())
  const onTime=due.filter(p=>{
    const close=p.history.find(e=>e.action==='close')
    return close&&new Date(Date.parse(close.at)+19800000).toISOString().slice(0,10)<=p.due
  })
  const cards=[
    {label:'Total projects',value:number(rows.length),meta:number(rows.filter(p=>p.stage==='Approved').length)+' active projects',icon:FolderKanban,target:'projects',color:'#09986e'},
    {label:'Land acquired',value:number(t.acquired,t.acquired>=1000?0:2),suffix:'ha',meta:t.proposed?percent(t.acquired,t.proposed)+'% of proposed land':'No land proposed',icon:LandPlot,target:'map',color:'#387fdf'},
    {label:'Compensation paid',value:shortMoney(t.paid).split(' ')[0],suffix:shortMoney(t.paid).split(' ')[1],meta:t.assessed?percent(t.paid,t.assessed)+'% of assessed':'No awards recorded',icon:Wallet,target:'finance',color:'#dd902a'},
    {label:'Affected families',value:number(t.families),meta:number(t.displaced)+' displaced families',icon:Users,target:'families',color:'#8765dd'},
    {label:'Land proposed',value:number(t.proposed,1),suffix:'ha',meta:number(t.parcels)+' parcels',icon:MapPinned,target:'projects',color:'#09986e'},
    {label:'Land notified',value:number(t.notified,1),suffix:'ha',meta:number(t.notifications)+' notices issued',icon:Flag,target:'reports',color:'#dd902a'},
    {label:'Possession',value:number(t.possession,1),suffix:'ha',meta:t.proposed?percent(t.possession,t.proposed)+'% of proposed land':'No land proposed',icon:FileCheck2,target:'map',color:'#8765dd'},
    {label:'Assessed amount',value:shortMoney(t.assessed),meta:number(t.awards)+' awards declared',icon:HandCoins,target:'finance',color:'#09986e'},
    {label:'Displaced families',value:number(t.displaced),meta:number(t.families)+' affected families',icon:Milestone,target:'families',color:'#387fdf'},
    {label:'R&R delivered',value:number(t.settled),meta:number(t.entitled-t.settled)+' families pending',icon:UserRoundCheck,target:'families',color:'#8765dd'},
    {label:'Notices issued',value:number(t.notifications),meta:number(t.notified,1)+' ha notified',icon:Megaphone,target:'history',color:'#09986e'},
    {label:'Awards declared',value:number(t.awards),meta:shortMoney(t.assessed)+' assessed',icon:BookCheck,target:'finance',color:'#387fdf'},
    {label:'Projects due',value:number(due.length),meta:due.length?percent(onTime.length,due.length)+'% closed on time':'None due to date',icon:CalendarCheck,target:'alerts',color:'#dd902a'},
    {label:'Cases closed',value:number(rows.filter(p=>p.stage==='Closed').length),meta:'Across all target dates',icon:CircleCheck,target:'reports',color:'#8765dd'}
  ]
  const indices=metrics==='Land milestones'?[4,5,1,6]:metrics==='Compensation and R&R'?[7,2,8,9]:metrics==='Notices and deadlines'?[10,11,12,13]:[0,1,2,3]
  return <div className="bs-metrics">{indices.map(i=>{
    const {label,value,suffix,meta,icon:Icon,target,color}=cards[i]
    return <button key={label} className="bs-card bs-metric" onClick={()=>go(target)} style={{'--tone':color} as CSSProperties} title={label+' · Activity over the last twelve 30-day periods'}>
      <span><i><Icon size={18}/></i>{label}</span>
      <strong>{value}{suffix&&<small> {suffix}</small>}</strong>
      <small>{meta}</small>
      {value.length<9&&(i!==9||!t.settled||values[i].some(Boolean))&&<Trend values={values[i]}/>}
    </button>
  })}</div>
}
function StatusRing({rows,go}:Navigation) {
  const [hot,setHot]=useState('')
  const [group,setGroup]=useState('Status')
  const total=rows.length
  const groups=group==='Sector'?Object.fromEntries(sectors.map((s,i)=>[s,['#09976e','#407fc8','#edac44','#8a79da','#ea7557','#85c9ad'][i]])):statusColors
  const buckets=Object.entries(groups).map(([label,color])=>({label,color,count:rows.filter(p=>(group==='Sector'?p.sector:status(p))===label).length})).filter(b=>b.count>0)
  let offset=0
  const chosen=buckets.find(b=>b.label===hot)
  return <section className="bs-card bs-status">
    <div className="bs-cardtop"><h2>{group==='Sector'?'Project sectors':'Project status'}</h2>
      <label className="bs-compact">{group}<ChevronDown size={14}/><select aria-label="Group projects" value={group} onChange={e=>{setGroup(e.target.value);setHot('')}}><option>Status</option><option>Sector</option></select></label>
    </div>
    <div className="bs-distribution">
    <div className="bs-ring">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        {!total&&<circle cx="100" cy="100" r="84" fill="none" stroke="#edf1ef" strokeWidth="23"/>}
        {buckets.map(({label,count,color})=>{
          const start=offset,size=count/total*100,gap=buckets.length>1?Math.min(size/3,.58):0
          offset+=size
          return <circle key={label} cx="100" cy="100" r="84" fill="none" stroke={color} strokeWidth={label===hot?28:24} pathLength={100}
            strokeDasharray={size-gap+' '+(100-size+gap)} strokeDashoffset={-start-gap/2} transform="rotate(-90 100 100)"
            style={{opacity:hot&&hot!==label ? .45 : 1}} onMouseEnter={()=>setHot(label)} onMouseLeave={()=>setHot('')} onClick={()=>go('projects',label)}/>
        })}
      </svg>
      <div><strong>{chosen?.count??total}</strong><span>{chosen?.label||'Projects'}</span></div>
    </div>
    <div className="bs-legend">{buckets.map(({label,color,count})=><button key={label} onClick={()=>go('projects',label)} onMouseEnter={()=>setHot(label)} onMouseLeave={()=>setHot('')} onFocus={()=>setHot(label)} onBlur={()=>setHot('')}>
      <i style={{backgroundColor:color}}/><span>{label}</span><b>{count}</b><small>{percent(count,total)}%</small>
    </button>)}{!total&&<p className="bs-muted">No projects match the current filters.</p>}</div>
    </div>
  </section>
}
export function Overview(props:Navigation&{metrics:string}) {
  const {context,region,setRegion,go}=props
  const [rank,setRank]=useState(false)
  const values=useMemo(()=>mapValues(context),[context])
  return <>
    <Metrics {...props}/>
    <div className="bs-mid">
      <section className="bs-card bs-mapcard">
        <div className="bs-cardtop"><h2>Land acquisition</h2>
          <div className="bs-segments"><button aria-pressed={!rank} onClick={()=>setRank(false)}><Map size={14}/>Map</button><button aria-pressed={rank} onClick={()=>setRank(true)}><ChartNoAxesCombined size={15}/>Ranking</button></div>
          <button className="bs-icon" title="Expand land map" aria-label="Expand land map" onClick={()=>go('map')}><Expand size={16}/></button>
        </div>
        <div className="bs-mapbox">
          {!rank?<IndiaMap selected={region} values={values} onSelect={s=>setRegion(s===region?'':s)}/>:<div className="bs-rank">
          {Object.entries(values).sort((a,b)=>b[1]-a[1]).map(([state,val],i)=><button key={state} onClick={()=>{setRegion(state);setRank(false)}}><span>{i+1}</span>{state}<progress value={val} max={100}/><b>{val}%</b></button>)}</div>}
        </div>
      </section>
      <StatusRing {...props}/>
    </div>
    <Portfolio {...props} recent/>
  </>
}
export function Portfolio({rows,filter,go,open,recent=false,approvals=false}:Navigation&{recent?:boolean;approvals?:boolean}){
  const [query,setQuery]=useState('')
  const [sort,setSort]=useState('Updated')
  const [stage,setStage]=useState('')
  const [start,setStart]=useState(0)
  const limit=recent?5:12
  const matches=rows.filter(p=>(!filter||filter===status(p)||filter===p.sector)&&(!stage||p.stage===stage)&&[p.name,p.state,p.id,p.district,p.agency].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  if(sort==='Deadline')matches.sort((a,b)=>nextDue(a).localeCompare(nextDue(b)))
  if(sort==='Name')matches.sort((a,b)=>a.name.localeCompare(b.name))
  const pos=start>=matches.length?0:start
  return <section className="bs-card bs-list bs-portfolio">
    <div className="bs-cardtop">
      <h2>{recent?'Recent projects':(approvals?'Review queue':'Project register')}</h2>
      {recent?<button className="bs-link" onClick={()=>go('projects')}>View all <ArrowRight size={15}/></button>:<>
        <span className="bs-count">{matches.length}</span>
        <label className="bs-searchbox"><Search size={16}/><input value={query} onChange={e=>{setStart(0);setQuery(e.target.value)}} placeholder="Search projects"/></label>
        <select className="bs-selector" value={stage} aria-label="Stage" onChange={e=>{setStart(0);setStage(e.target.value)}}><option value="">All stages</option>{(approvals?['Submitted','Returned']:['Submitted','Approved','Returned','Closed','Rejected']).map(s=><option key={s}>{s}</option>)}</select>
        <label className="bs-compact"><ArrowUpDown size={14}/>{sort}<select value={sort} aria-label="Sort projects" onChange={e=>{setStart(0);setSort(e.target.value)}}><option>Updated</option><option>Deadline</option><option>Name</option></select></label>
      </>}
    </div>
    <div className="bs-tablewrap"><table>
      <thead><tr>{['Project name','Location','Proposed area',approvals?'Submitted':'Acquisition',approvals?'Review stage':'Status','Target date',''].map(x=><th key={x}>{x}</th>)}</tr></thead>
      <tbody>{matches.slice(pos,pos+limit).map(p=>{
        const t=summarise([p]),percentDone=percent(t.acquired,t.proposed),idx=sectors.indexOf(p.sector)
        const Icon=icons[idx]||FolderKanban
        const label=status(p)
        return <tr key={p.id} onClick={()=>open(p.id)}>
          <td><button className="bs-project"><i className={'bs-sector bs-sector-'+idx}><Icon size={17}/></i><span>{p.name}<small>{p.id}</small></span></button></td>
          <td data-label="Location">{p.state}<small>{p.district}</small></td>
          <td data-label="Proposed area">{number(t.proposed,4)} ha</td>
          <td data-label={approvals?'Submitted':'Acquisition'}>{approvals?date(p.created):<div className="bs-progress"><progress value={percentDone} max={100}/>{percentDone}%</div>}</td>
          <td><span className="bs-pill" style={{'--tone':statusColors[label]} as CSSProperties}>{approvals?p.stage:label}</span></td>
          <td data-label="Target date">{date(p.due)}
            {p.correctionDue&&<small>Correction by {date(p.correctionDue)}</small>}
            {p.originalDue&&p.originalDue!==p.due&&<small>Originally {date(p.originalDue)}</small>}
          </td><td><ChevronRight size={16}/></td>
        </tr>
      })}</tbody>
    </table></div>
    {!matches.length&&<div className="bs-empty">No matching projects.</div>}
    {!recent&&matches.length>limit&&<div className="bs-pager">{pos+1}–{Math.min(pos+limit,matches.length)} of {matches.length}<button aria-label="Previous" disabled={pos===0} onClick={()=>setStart(pos-limit)}><ChevronLeft size={16}/></button><button aria-label="Next" disabled={pos+limit>=matches.length} onClick={()=>setStart(pos+limit)}><ChevronRight size={16}/></button></div>}
  </section>
}
