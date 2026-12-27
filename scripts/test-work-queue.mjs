// Run with node --import tsx --test scripts/test-work-queue.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { workItems, responsibilities } from '../src/register/work.ts'

const day = '2026-12-15'
const parcel = (step, extra={}) => ({
  id:'T1', area:2.5, step, assessed:0, paid:0, entitled:0, settled:0, ...extra,
})
const project = (parcels=[], extra={}) => ({
  id:'P1', stage:'Approved', due:'2027-02-01', updated:'2026-10-05T10:00:00Z',
  history:[], parcels, ...extra,
})
const queue = (actor, ...rows) => workItems(rows, actor, 'officer', day)
const tasks = (actor, ...rows) => queue(actor,...rows).map(i=>i.task)

test('only the agency submits or revises, and the collector reviews once per project',()=>{
  const submitted=project([parcel('Survey'),parcel('Survey',{id:'T2'})],{stage:'Submitted'})
  assert.deepEqual(tasks('Collector',submitted),['Review the proposal'])
  for (const role of ['Surveyor','Agency','Finance','Rehabilitation']) assert.equal(queue(role,submitted).length,0)
  const own={...submitted,history:[{action:'resubmit',userId:'officer'}]}
  assert.equal(queue('Collector',own).length,0)
  const returned={...submitted,stage:'Returned',correctionDue:'2026-12-14'}
  assert.deepEqual(tasks('Agency',returned),['Revise the proposal'])
  assert.equal(queue('Agency',returned)[0].days,-1)
  assert.equal(queue('Collector',returned).length,0)
  assert.equal(queue('Surveyor',returned).length,0)
})

test('district pool, assigned, reassigned and stayed survey parcels are distinct',()=>{
  const approved=project([
    parcel('Survey'),
    parcel('Survey',{id:'T2',surveyorId:'officer'}),
    parcel('Survey',{id:'T3',surveyorId:'other'}),
    parcel('Survey',{id:'T4',hold:'stay',surveyorId:'officer'}),
  ])
  assert.deepEqual(queue('Surveyor',approved).map(i=>i.parcel.id),['T1','T2'])
  assert.deepEqual(tasks('Collector',approved),['Assign a surveyor','Review the stay'])
  assert.deepEqual(queue('Surveyor',approved).map(i=>i.section),['parcels','parcels'])
})

test('proceedings, objection resolution and possession follow the recorded step',()=>{
  const review=project([
    parcel('Notification'),parcel('Notification',{id:'T2',consultedAt:day}),
    parcel('Award',{id:'T3',objection:'yes'}),parcel('Award',{id:'T4',objection:'yes',heardAt:day}),
    parcel('Award',{id:'T5'}),parcel('Possession',{id:'T6'}),
  ])
  assert.deepEqual(tasks('Collector',review),['Record proceedings','Issue a notification',
    'Document the hearing','Decide the objection','Review the award','Document possession'])
  assert.deepEqual(tasks('Surveyor',review),[])
})

test('finance and R&R work in parallel and a shared entitlement stays on its primary parcel',()=>{
  const active=parcel('Settlement',{assessed:100,paid:20,entitled:2,settled:1})
  const caseFile=project([active,parcel('Settlement',{id:'T2',pendingLinked:1}),
    {...active,id:'T3',hold:'stay'}])
  assert.deepEqual(tasks('Finance',caseFile),['Reconcile compensation'])
  assert.deepEqual(tasks('Rehabilitation',caseFile),['Verify benefit delivery'])
  assert.deepEqual(queue('Rehabilitation',caseFile).map(i=>i.parcel.id),['T1'])
  assert.deepEqual(tasks('Collector',caseFile),['Review the stay'])
})

test('only possession triggers agency handover and all receipts are required for closure',()=>{
  const waiting=project([parcel('Complete'),parcel('Complete',{id:'T2',handoverAt:day})])
  assert.deepEqual(tasks('Agency',waiting),['Acknowledge handover'])
  assert.deepEqual(tasks('Collector',waiting),[])
  const received=project([parcel('Complete',{handoverAt:day})])
  assert.deepEqual(tasks('Agency',received),[])
  assert.deepEqual(tasks('Collector',received),['Review for closure'])
  for(const role in responsibilities){
    const closed=queue(role,{...received,stage:'Closed'},{...waiting,stage:'Rejected'})
    assert.equal(closed.length,role==='Auditor'?2:0)
    assert.ok(closed.every(i=>i.days===null && i.section==='history'))
  }
})

test('oversight reviews blocked and time-sensitive cases with read-only history links',()=>{
  const corrections=project([],{id:'P2',stage:'Returned',correctionDue:'2026-12-14'})
  const near=project([],{id:'P3',due:'2026-12-29'})
  const blocked=project([parcel('Award',{id:'T2',objection:'yes'})],{id:'P4'})
  for(const role of ['National','State','Auditor']){
    const items=queue(role,project(),near,blocked,corrections)
    assert.ok(items.every(i=>i.section==='history'))
    assert.equal(items.length,role==='Auditor'?4:3)
    assert.deepEqual(items.slice(0,2).map(i=>i.days),[-1,14])
    if(role!=='Auditor')assert.equal(items[2].parcel.id,'T2')
  }
})
