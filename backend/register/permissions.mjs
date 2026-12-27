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
  if (u.role===d.actor) return true
  if (['Finance','Rehabilitation'].includes(d.actor)) return false
  if (d.actor==='Collector') {
    if(d.action==='award')return u.role==='Finance'
    if(d.action==='possess')return u.role==='Agency'
    if(['hold','release','object','resolve','hearing','upload','consult'].includes(d.action))return false
    return ['Agency','Surveyor','Finance','Rehabilitation','Auditor'].includes(u.role)
  }
  if(d.actor==='Agency')return ['submit','resubmit'].includes(d.action)&&['Surveyor','Auditor'].includes(u.role)
  return false
}

// Whitelist scope before applying the more restrictive field-level rules.
export function visibleProject(u,source) {
  check(allowed(u,source),'Case outside your jurisdiction.',403)
  const p=structuredClone(source)
  const family=['Agency','Collector','Rehabilitation'].includes(u.role)
  const finance=['Finance','Collector'].includes(u.role)
  p.documents=p.documents.filter(d=>canDownload(u,d))
  delete p.submittedByIndex
  for (const t of p.parcels) {
    if (!['Collector','Surveyor'].includes(u.role)) {delete t.surveyorId;delete t.surveyorName}
    if (!family) delete t.familyLinks
    if (!finance) { delete t.allocations; delete t.transactions }
    if (!['Surveyor','Collector','Agency'].includes(u.role)) delete t.gps
  }
  for (const h of p.history) {
    if (!['Collector','Surveyor','Auditor'].includes(u.role)) {
      delete h.surveyorId;delete h.surveyorName
      if(h.action==='assign') h.note='Survey assignment updated'
    }
    if (!finance) { delete h.recipient; delete h.treasuryRef; delete h.priorRef; delete h.allocations }
    if (!family) { delete h.familyCode; delete h.familyLinks; delete h.benefit }
    if (!['Agency','Collector'].includes(u.role)) delete h.proposal
    if ((!finance && h.actor==='Finance') || (!family && h.actor==='Rehabilitation')) h.note='Restricted record'
  }
  return p
}
