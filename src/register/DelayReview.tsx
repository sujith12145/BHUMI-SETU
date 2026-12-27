import { useEffect, useMemo, useState } from 'react'
import type { Project } from './model'

const day = 86_400_000
type Snapshot = {project:Project; at:number; deadline:number; age:number; objections:number; unpaid:number; late:boolean}
const milestones = new Set(['submit','return','approve','survey','notify','award','possess','handover'])

// A single forecast per project. Use recording times, including for backdated
// decisions. Outcome fields never contribute to the features or the risk score.
function snapshot(project:Project, now:number): Snapshot | undefined {
  const events = project.history
  if (events.some(h=>['extend','resubmit','reject'].includes(h.action)) || !events.some(h=>h.action==='submit')) return
  const at=Date.parse(project.created)+30*day
  const deadline=Date.parse(project.due+'T00:00:00+05:30')+day
  const closed=events.find(h=>h.action==='close')
  const end=closed ? Date.parse(closed.at) : Infinity
  if (!(at<=now && at<deadline && at<end)) return
  let last=at-30*day
  const objections=new Set<string>()
  const balances=new Map<string,number>()
  for(const h of [...events].reverse()){
    const time=Date.parse(h.at)
    if(!(time<=at))continue
    if(milestones.has(h.action))last=Math.max(last,time)
    if(!h.parcelId)continue
    if(h.action==='object')objections.add(h.parcelId)
    if(h.action==='resolve')objections.delete(h.parcelId)
    if(['award','pay','reverse'].includes(h.action)){
      if(!Number.isSafeInteger(h.amount))return
      balances.set(h.parcelId,(balances.get(h.parcelId)??0)+(h.action==='pay'?-1:1)*h.amount!)
    }
  }
  return {project, at, deadline, age:Math.floor((at-last)/day), objections:objections.size,
    unpaid:[...balances.values()].filter(n=>n>0).length, late:end>=deadline}
}

function bucket(s:Snapshot, full:boolean){
  const age=s.age<7?0:s.age<21?1:2
  return full ? age*4+2*Number(s.objections>0)+Number(s.unpaid>0) : age
}

function estimator(train:Snapshot[], full:boolean){
  const bins=Array.from({length:12},()=>({total:0,late:0}))
  let late=0
  for (const s of train){
    const bin=bins[bucket(s,full)]
    bin.total++
    if(s.late){bin.late++;late++}
  }
  // Blend sparse groups towards the earlier portfolio rate with five pseudo-observations.
  return (s:Snapshot)=>{
    const bin=bins[bucket(s,full)]
    return {rate:(bin.late+5*late/train.length)/(bin.total+5), count:bin.total}
  }
}

function delayEvaluation(rows:Project[],now:number){
  const cases=rows.map(p=>snapshot(p,now)).filter((s):s is Snapshot=>!!s)
  const due=cases.filter(s=>s.deadline<=now).sort((a,b)=>a.at-b.at)
  const cutoff=due[Math.floor(due.length*.7)]?.at
  // Omit cases straddling the split. Their results were unavailable when the
  // first evaluation forecast would have been made.
  const train=due.filter(s=>s.deadline<=cutoff)
  const test=due.filter(s=>s.at>=cutoff)
  const diverse=(set:Snapshot[])=>set.some(s=>s.late)&&set.some(s=>!s.late)
  const counts={train:train.length,test:test.length}
  if(train.length<40 || test.length<15 || !diverse(train) || !diverse(test))return {counts}
  const scores=[false,true].map(full=>{
    const estimate=estimator(train,full)
    let alarms=0,missed=0
    for (const s of test){
      const flagged=estimate(s).rate>=.5
      if(flagged && !s.late)alarms++
      if(!flagged && s.late)missed++
    }
    return {name:full?'Stage age, objections and unpaid awards':'Stage age alone',alarms,missed}
  })
  const predict=estimator(train,true)
  const estimates=cases.filter(s=>s.at>=cutoff && s.deadline>now && s.project.stage!=='Closed')
    .map(s=>({...s,...predict(s)})).filter(s=>s.count>=5).sort((a,b)=>b.rate-a.rate)
  return {counts,scores,estimates}
}

export function DelayReview({rows}:{rows:Project[]}){
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{
    const timer=window.setInterval(()=>setNow(Date.now()),60_000)
    return ()=>window.clearInterval(timer)
  },[])
  const {counts,scores,estimates}=useMemo(()=>delayEvaluation(rows,now),[rows,now])
  return <details className="bs-card" style={{padding:'14px 18px',lineHeight:1.6,fontSize:13}}>
    <summary style={{cursor:'pointer',fontWeight:620}}>Day 30 delay review · {scores?counts.test+' later cases tested':'Awaiting enough case history'}</summary>
    <p style={{marginBlock:8}}>Uses records available 30 days after submission for projects still open then. Cases with revised targets, resubmissions or rejection are excluded. Delay means the case remained open past its target date in India.</p>
    {!scores ? <p>This view covers {counts.train} earlier and {counts.test} later cases. Estimates need at least 40 earlier cases and 15 later cases, with on-time and late outcomes in each group.</p> :
      <>
        <p>Rates learned from {counts.train} earlier cases were tested on {counts.test} later cases. A rate of at least 50% triggered a warning. The two methods use the same cases.</p>
        {scores.map(row=><p key={row.name} style={{marginBlock:8}}><strong>{row.name}</strong> · {row.alarms} false alarms · {row.missed} missed delays</p>)}
        <h3 style={{fontWeight:620}}>Open projects at their 30-day checkpoint</h3>
        <p>Up to five projects are shown using the earlier cases only. Groups match days since the last milestone (under 7, 7–20 or 21+), open objections and unpaid awards. Five additional observations at the overall rate temper small samples. Estimates are advisory only.</p>
        {estimates?.length ? <ul>{estimates.slice(0,5).map(s=><li key={s.project.id} style={{marginTop:8,overflowWrap:'anywhere'}}>
          <strong>{s.project.name} · {Math.round(s.rate*100)}% estimated delay risk</strong>
          <br/>{s.age} days since milestone · {s.objections} open objections · {s.unpaid} unpaid awards · {s.count} comparable cases
        </li>)}</ul> : <p>No eligible open projects with at least five comparable cases.</p>}
      </>}
  </details>
}
