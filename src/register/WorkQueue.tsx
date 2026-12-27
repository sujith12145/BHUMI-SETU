import { useMemo, useRef } from 'react'
import {
  ArrowRight, Building2, CalendarDays, ChartNoAxesCombined, ChevronLeft, ChevronRight,
  ClipboardCheck, FileSearch, HeartHandshake, Inbox, Landmark, MapPinCheck, Search,
  Wallet, X, type LucideIcon,
} from 'lucide-react'
import type { Navigation } from './Overview'
import type { Actor } from './model'
import { date, nextDue, number } from './data'
import { responsibilities, emptyFilter, type WindowName, type WorkFilter, type WorkItem } from './work'
import './WorkQueue.css'

const roleIcons: Record<Actor,LucideIcon> = {
  Agency:Building2, Collector:ClipboardCheck, Surveyor:MapPinCheck, Finance:Wallet, Rehabilitation:HeartHandshake, State:Landmark, National:ChartNoAxesCombined, Auditor:FileSearch
}

type Common = {actor:Actor;work:WorkItem[];scoped:boolean}
const review = (actor:Actor) => ['National','State','Auditor'].includes(actor)
const itemCount = (actor:Actor, n:number) =>
  number(n)+(review(actor) ? n===1?' case to review':' cases to review' : n===1?' task':' tasks')

export function WorkSummary({actor, role, work, scoped, show}:Common & {role:string;show:()=>void}) {
  const Icon=roleIcons[actor]
  const { title}=responsibilities[actor]
  const overdue=work.filter(i=>i.days!==null && i.days<0).length
  return <button className="wq-summary" onClick={show}>
    <span className="wq-symbol"><Icon size={21}/></span>
    <span className="wq-summary-copy"><b>{role}</b><small>{title}</small></span>
    <span className="wq-tally">
      {itemCount(actor,work.length)}{scoped?' in view':''}
      {!!overdue&&<strong>{number(overdue)} overdue</strong>}
    </span>
    <span className="wq-jump">Open my work <ArrowRight size={16}/></span>
  </button>
}

const size=12
type Props = Common & Pick<Navigation,'go'|'open'> & {filter:WorkFilter;update:(filter:WorkFilter)=>void;clear:()=>void}

function Target({item}:{item:WorkItem}){
  const {days,project}=item
  const target=days===null?project.updated:nextDue(project)
  const title=days===null?'Last updated':project.correctionDue?'Correction due':'Project target'
  const relative=days===null?project.stage:days<0?number(-days)+(days===-1?' day':' days')+' overdue':
    days===0?'Due today':days===1?'Due tomorrow':'Due in '+number(days)+' days'
  return <span className="wq-due">
    <strong data-tone={days===null?'complete':days<0?'late':days<=14?'soon':'later'}>{relative}</strong>
    <small><CalendarDays size={13}/>{title} · <time dateTime={target}>{date(target)}</time></small>
  </span>
}

export function WorkQueue({actor,work,scoped,go,open,filter,update,clear}:Props){
  const Icon=roleIcons[actor]
  const {title,description,empty,shortcut,destination}=responsibilities[actor]
  const {window:time,search,category}=filter
  const survey=actor==='Surveyor'
  const list=useRef<HTMLHeadingElement>(null)
  const group=useMemo(()=>(item:WorkItem)=>survey?(item.parcel?.surveyorId?'Assigned to you':'District pool'):item.task,[survey])
  const groups=useMemo(()=>Array.from(new Set(work.map(group))).sort(),[group,work])
  const counts={all:work.length,overdue:0,soon:0}
  for(const {days} of work){
    if(days===null)continue
    if(days<0)counts.overdue++
    else if(days<=14)counts.soon++
  }
  const selected=useMemo(()=>{
    const term=search.toLowerCase().trim()
    return work.filter(item=>{
      if(category && group(item)!==category)return false
      if(time==='overdue'&&(item.days===null||item.days>=0))return false
      if(time==='soon'&&(item.days===null||item.days<0||item.days>14))return false
      if(!term)return true
      const {project:p,parcel:t}=item
      return [p.name,p.id,p.agency,p.state,p.district,t?.village,t?.survey,t?.ulpin,item.task].some(v=>v?.toLowerCase().includes(term))
    })
  },[work,group,time,search,category])
  const offset=filter.offset<selected.length?filter.offset:0
  const end=Math.min(offset+size,selected.length)
  const change=(part:Partial<WorkFilter>)=>update({...filter,offset:0,...part})
  const move=(by:number)=>{
    change({offset:offset+by})
    list.current?.focus()
    list.current?.scrollIntoView({block:'start'})
  }
  const windows:[WindowName,string][]=[['all',review(actor)?'All cases':'All tasks'],['overdue','Overdue'],['soon','Due within 14 days']]
  return <>
    <section className="wq-guide" aria-label="Role responsibilities">
      <span className="wq-symbol"><Icon size={23}/></span>
      <div><h2>{title}</h2><p>{description}</p></div>
      <button onClick={()=>go(destination)}>{shortcut}<ArrowRight size={16}/></button>
    </section>
    <section className="bs-card wq-list" aria-labelledby="wq-heading">
      <div className="wq-top">
        <h2 id="wq-heading" ref={list} tabIndex={-1}>{review(actor)?'Review list':'Your tasks'}</h2>
        <label className="bs-searchbox">
          <Search size={17}/>
          <input type="search" aria-label="Search my work" placeholder="Project, ID, district or survey" value={search}
            onChange={e=>change({search:e.target.value})}/>
        </label>
        {(groups.length>1||category||survey)&&<select aria-label={survey?'Filter by assignment':'Filter by task'}
          value={category} onChange={e=>change({category:e.target.value})}>
          <option value="">{survey?'All assignments':'All actions'}</option>
          {category&&!groups.includes(category)&&<option value={category}>{category}</option>}
          {groups.map(g=><option key={g}>{g}</option>)}
        </select>}
      </div>
      <div className="wq-choices" role="group" aria-label="Filter work by deadline">
        {windows.map(([key,label])=><button key={key} aria-pressed={time===key} onClick={()=>change({window:key})}>
          {label} <b>{number(counts[key])}</b>
        </button>)}
        <span>{scoped?'Filtered view · ':''}Earliest targets first</span>
      </div>
      {selected.length>0?<ol className="wq-items" start={offset+1}>
        {selected.slice(offset,end).map(item=>{
          const {project:p,parcel:t}=item
          return <li key={p.id+'/'+(t?.id||'')}>
            <button onClick={()=>open(p.id,t?.id,item.section)}>
              <span className="wq-project"><b>{p.name}</b><small>{p.id} · {p.district}, {p.state}</small>
                {t&&<small>{t.village} · Survey {t.survey}</small>}
              </span>
              <span className="wq-task"><b>{item.task}</b><small>{item.detail}</small></span>
              <Target item={item}/><ChevronRight size={19}/>
            </button>
          </li>
        })}
      </ol>:<div className="wq-empty">
        <Inbox size={30} strokeWidth={1.6}/>
        <h3>{work.length||scoped?'No matches in this view':'Nothing waiting here'}</h3>
        {!work.length&&!scoped?<p>{empty}</p>:
          <button className="bs-btn" onClick={()=>{update(emptyFilter);if(scoped)clear()}}><X size={15}/>Reset work filters</button>}
      </div>}
      <div className="bs-pager">
        <span role="status">{selected.length?number(offset+1)+'–'+number(end)+' of ':''}{itemCount(actor,selected.length)}</span>
        {selected.length>size&&<>
          <button aria-label="Previous work items" disabled={offset===0} onClick={()=>move(-size)}><ChevronLeft size={16}/></button>
          <button aria-label="Next work items" disabled={end>=selected.length} onClick={()=>move(size)}><ChevronRight size={16}/></button>
        </>}
      </div>
    </section>
  </>
}
