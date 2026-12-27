import type { Actor, Project, Parcel } from './model'
export const states = ["Andaman and Nicobar Islands","Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chandigarh","Chhattisgarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Goa","Gujarat","Haryana","Himachal Pradesh","Jammu and Kashmir","Jharkhand","Karnataka","Kerala","Ladakh","Lakshadweep","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Puducherry","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal"]
export const sectors = ["Highways","Railways","Irrigation","Renewable energy","Urban development","Industry"]
export const actors: Record<Actor,[string,string]> = {
  National: ['Rajesh Sharma','National officer'], Agency: ['Aditi Rao','Project agency'],
  Collector: ['K. Srinivas','District collector'], Surveyor: ['Suresh Kumar','Field surveyor'],
  Finance: ['R. K. Verma','Finance officer'], Rehabilitation: ['L. Devi','R&R officer'],
  State: ['V. S. Rao','Andhra Pradesh'], Auditor: ['A. Sengupta','National auditor'],
}
export const number = (n:number, maximumFractionDigits=2) => n.toLocaleString('en-IN',{maximumFractionDigits})
export const money = (n:number) => '₹'+number(n)
export const shortMoney = (n:number) => n >= 1e7 ? '₹'+number(n/1e7,1)+' Cr' : n >= 1e5 ? '₹'+number(n/1e5,1)+' L' : money(n)
export const date = (s:string) => new Date(s).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Kolkata'})
export const today = () => new Date(Date.now()+19800000).toISOString().slice(0,10)
export const nextDue = (p:Project) => p.correctionDue || p.due
export const dueDays = (p:Project) => (Date.parse(nextDue(p)) - Date.parse(today())) / 86400000
export const entitled = (t:Parcel) => t.entitled ?? t.displaced
export const percent = (part:number,whole:number) => whole ? Math.round(part*1000/whole)/10 : 0
export const complete = (p:Project)=>p.stage==='Closed'||p.stage==='Rejected'
export function summarise(projects:Project[]) {
  const result={proposed:0, acquired:0, notified:0, possession:0, families:0, displaced:0, entitled:0, settled:0, assessed:0, paid:0, tendered:0, deposited:0, failed:0, notifications:0, awards:0, parcels:0}
  for(const p of projects) if(p.stage!=='Rejected') for(const item of p.parcels){
    // Each area is entered to four decimals. Sum square metres before converting to hectares.
    const area=Math.round(item.area*10000)
    result.parcels++; result.proposed+=area
    if(item.notifiedAt){result.notifications++; result.notified+=area}
    if(item.awardedAt){result.awards++; result.acquired+=area}
    if(item.possessedAt) result.possession+=area
    result.entitled+=entitled(item)
    for(const k of ['tendered','deposited','failed'] as const) result[k]+=item[k]??0
    for(const k of ['families','displaced','settled','assessed','paid'] as const) result[k]+=item[k]
  }
  for(const k of ['proposed','acquired','notified','possession'] as const)result[k]/=10000
  return result
}
export const statusColors = {'On track':'#0a906e','In review':'#e9a234','Delayed':'#e27155','Completed':'#6195df','Rejected':'#9096a0'}
export function status(p:Project) {
  if(p.stage==='Rejected')return 'Rejected'
  if(p.stage==='Closed')return 'Completed'
  if(dueDays(p)<0)return 'Delayed'
  if(p.stage!=='Approved'||p.parcels.some(t=>t.hold||t.objection))return 'In review'
  return 'On track'
}
export function warnings(p:Project) {
  const list:string[]=[]
  if(complete(p)) return list
  const days=dueDays(p)
  if(days<0)list.push(Math.abs(days)+' days overdue')
  else if(days<=14)list.push(days===0?'Due today':'Due in '+days+' days')
  if(p.stage==='Returned')list.push('Correction requested')
  if(p.stage==='Submitted')list.push('Awaiting scrutiny')
  if(p.parcels.some(x=>x.hold))list.push('Active stay')
  if(p.parcels.some(x=>x.objection))list.push('Open objection')
  if(p.parcels.some(x=>x.assessed>x.paid))list.push('Payment pending')
  if(p.parcels.some(x=>x.step==='Settlement'&&(entitled(x)>x.settled||x.pendingLinked)))list.push('R&R pending')
  if(p.ruleVersion&&p.parcels.some(x=>x.step==='Complete'&&!x.handoverAt))list.push('Handover pending')
  return list
}
export function parcelStatus(p:Project,t:Parcel) {
  if(p.stage!=='Approved'&&p.stage!=='Closed')return p.stage
  return t.hold?'On hold':t.objection?'Objection':t.step
}
export function mapValues(projects:Project[]):Record<string,number>{
  const result:Record<string,number>={}
  for(const state of new Set(projects.map(p=>p.state))){
    const totals=summarise(projects.filter(p=>p.state===state))
    if(totals.proposed>0) result[state]=percent(totals.acquired,totals.proposed)
  }
  return result
}
