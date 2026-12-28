import {check} from './workflow.mjs'
import {states} from './states.mjs'

const normal = s => typeof s === 'string' ? s.normalize('NFKC').trim().toLowerCase().replace(/\s+/gu,' ') : ''
const matches=(a,b)=>!!normal(a)&&normal(a)===normal(b)
export function allowed(u,p) {
  if (['National','Auditor'].includes(u.role)) return true
  if (!states.includes(u.state)||u.state!==p.state) return false
  if (u.role==='State') return true
  if (!matches(u.district,p.district)) return false
  if (u.role==='Agency') return matches(u.agency,p.agency)
  return ['Collector','Surveyor','Finance','Rehabilitation'].includes(u.role)
}
export function scopeKey(vault,p) {
  return {
    state:vault.index('state:'+p.state),
    district:vault.index('district:'+normal(p.district)),
    agency:vault.index('agency:'+normal(p.agency)),
  }
}
export function scopeSQL(vault,u) {
  const keys=scopeKey(vault,u)
  if (['National','Auditor'].includes(u.role)) return ['1']
  if (u.role==='State') return ['state=?', keys.state]
  if (u.role==='Agency') return ['state=? AND district=? AND agency=?',keys.state,keys.district,keys.agency]
  if (['Collector','Surveyor','Finance','Rehabilitation'].includes(u.role))
    return ['state=? AND district=?',keys.state,keys.district]
  return ['0']
}
export function canDownload(u,d) {
  if (u.role==='Collector') return true
  if (u.role===d.actor) return ['Agency','Surveyor','Finance','Rehabilitation'].includes(u.role)
  if(d.actor==='Collector') {
    if(d.action==='award')return u.role==='Finance'
    if(d.action==='possess')return u.role==='Agency'
    return ['approve','return','reject','notify','extend','close'].includes(d.action) &&
      ['Agency','Surveyor','Finance','Rehabilitation','Auditor'].includes(u.role)
  }
  if(d.actor==='Agency')return ['submit','resubmit'].includes(d.action)&&['Surveyor','Auditor'].includes(u.role)
  return false
}

// Only release listed fields. In particular, adding a field to a stored case
// must not make it visible to every account in the jurisdiction.
function select(source,fields) {
  const out={}
  for(const field of fields)if(Object.hasOwn(source,field))out[field]=source[field]
  return out
}
const summary=['id','name','agency','sector','purpose','state','district','due','stage','version','created','updated','correctionDue','originalDue','ruleVersion']
const parcelSummary=['id','village','survey','area','step','assessed','paid','families','displaced','settled','entitled','pendingLinked',
  'notifiedAt','awardedAt','possessedAt','consultedAt','heardAt','handoverAt','tendered','deposited','failed']
const evidence=['id','name','version','at','actor','parcelId','hash','size','action','mime']
const activity=['actor','action','at','occurredOn','due','amount','parcelId','ruleVersion']
const assignment=['surveyorId','surveyorName']
const share=['recipient','amount']
const payment=['action','amount','recipient','treasuryRef','priorRef','occurredOn']
const identity=['userId','userName']
const familyFields=['code','displaced','primary','benefits','delivered']
const submittedFields=['name','purpose','state','district','agency','sector','due']
const submittedParcel=['village','survey','ulpin','area','families','displaced']

export function visibleProject(u,source) {
  check(allowed(u,source),'Case outside your jurisdiction.',403)
  const p=select(source,summary)
  const collector=u.role==='Collector', auditor=u.role==='Auditor'
  const family=['Agency','Collector','Rehabilitation'].includes(u.role)
  const finance=collector||u.role==='Finance'
  const spatial=collector||['Agency','Surveyor'].includes(u.role)
  const canIdentify=record=>collector||auditor||!!u.id&&record.userId===u.id
  if(collector||auditor||source.submitterId===u.id)p.submitterId=source.submitterId
  const visibleFiles=new Set()
  p.documents=source.documents.filter(d=>canDownload(u,d)).map(d=>{
    visibleFiles.add(d.id)
    const file=select(d,evidence)
    if(canIdentify(d))Object.assign(file,select(d,identity))
    return file
  })
  p.parcels=source.parcels.map(t=>{
    const row=select(t,parcelSummary)
    // Everyone needs the workflow block. Only the collector needs the reasons.
    if(t.hold)row.hold=collector?t.hold:'Active stay'
    if(t.objection)row.objection=collector?t.objection:'Open objection'
    if(collector||u.role==='Surveyor')Object.assign(row,select(t,assignment))
    if(family&&t.familyLinks)row.familyLinks=t.familyLinks.map(f=>select(f,familyFields))
    if(finance&&t.allocations)row.allocations=t.allocations.map(a=>select(a,share))
    if(finance&&t.transactions)row.transactions=t.transactions.map(tx=>select(tx,payment))
    if(spatial){
      if(t.ulpin)row.ulpin=t.ulpin
      if(t.gps)row.gps=select(t.gps,['lat','lng','accuracy','time'])
      if(t.boundary)row.boundary=select(t.boundary,['ring','source','batch','asOf'])
    }
    return row
  })
  p.history=source.history.map(h=>{
    const change=select(h,activity)
    if(canIdentify(h))Object.assign(change,select(h,identity))
    if(h.fileId&&visibleFiles.has(h.fileId))change.fileId=h.fileId
    if(collector||auditor||u.role==='Surveyor')Object.assign(change,select(h,assignment))
    if(finance){
      Object.assign(change,select(h,['recipient','treasuryRef','priorRef']))
      if(h.allocations)change.allocations=h.allocations.map(a=>select(a,share))
    }
    if(family)Object.assign(change,select(h,['familyCode','benefit']))
    if(collector)Object.assign(change,select(h,['assessment','consultation','consent']))
    if(h.proposal&&(collector||u.role==='Agency')){
      change.proposal=select(h.proposal,submittedFields)
      change.proposal.parcels=h.proposal.parcels.map(t=>select(t,submittedParcel))
    }
    // Return/rejection instructions are needed for corrections by the agency.
    const feedback=u.role==='Agency'&&h.actor==='Collector'&&['return','reject'].includes(h.action)
    change.note=collector||u.role===h.actor||feedback?h.note:''
    return change
  })
  return p
}
