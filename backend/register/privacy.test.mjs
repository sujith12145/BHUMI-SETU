import test from 'node:test'
import assert from 'node:assert/strict'
import {visibleProject,canDownload} from './permissions.mjs'
import {decodeUpload} from './uploads.mjs'

const location={state:'Gujarat',district:'Anand',agency:'Synthetic board'}
const extra={unreviewed:'DO-NOT-RELEASE'}
const officer={userId:'officer-a',userName:'Test official'}
const parcel={id:'parcel',survey:'10',village:'North',area:1,step:'Award',hold:'Stay details',objection:'Objection details',
  ulpin:'LAND-ID',gps:{lat:20,lng:73,...extra},boundary:{ring:[[73,20]],source:'Authority',...extra},
  familyLinks:[{code:'FAMILY-A',...extra}],allocations:[{recipient:'RECEIVER-A',amount:100,...extra}],
  transactions:[{recipient:'RECEIVER-A',treasuryRef:'TRANSFER-A',amount:100,...extra}],...extra}
const project={...location,id:'case',submitterId:'staff-id',submittedByIndex:['DO-NOT-RELEASE'],...extra,
  parcels:[parcel],documents:[{id:'restricted',actor:'Collector',action:'consult',name:'Private.pdf',...officer,...extra},
    {id:'plan',actor:'Agency',action:'submit',name:'Plan.pdf',...officer,...extra}],
  history:[{actor:'Collector',action:'consult',fileId:'restricted',note:'Consultation details',consent:'Private reference',...officer,...extra},
    {actor:'Agency',action:'submit',fileId:'plan',proposal:{name:'Proposal',...extra,parcels:[{...extra,village:'North'}]},...officer,...extra},
    {actor:'Collector',action:'return',note:'Correct the parcel schedule',...officer}]}
const read=role=>visibleProject({...location,id:'reader',role},project)

test('only reviewed case fields, permitted file references and role-specific data leave the register',()=>{
  for(const role of ['Agency','Collector','Surveyor','Finance','Rehabilitation','State','National','Auditor']){
    const out=read(role)
    const json=JSON.stringify(out)
    assert.ok(!json.includes(extra.unreviewed),role)
    assert.equal(json.includes('FAMILY-A'),['Agency','Collector','Rehabilitation'].includes(role))
    assert.equal(json.includes('TRANSFER-A'),['Collector','Finance'].includes(role))
    assert.equal(json.includes('RECEIVER-A'),['Collector','Finance'].includes(role))
    const spatial=['Agency','Collector','Surveyor'].includes(role)
    for(const key of ['gps','ulpin','boundary'])assert.equal(key in out.parcels[0],spatial,role+' '+key)
    assert.equal(out.history[0].fileId,role==='Collector'?'restricted':undefined)
    assert.equal(json.includes('Private reference'),role==='Collector')
    assert.equal(json.includes('Consultation details'),role==='Collector')
    assert.equal(json.includes('Stay details'),role==='Collector')
    assert.equal(json.includes('Objection details'),role==='Collector')
    assert.equal(json.includes('Correct the parcel schedule'),['Agency','Collector'].includes(role))
    assert.equal(json.includes('officer-a'),['Auditor','Collector'].includes(role))
    assert.ok(out.parcels[0].hold&&out.parcels[0].objection)
    for(const h of out.history)if(h.fileId)assert.ok(out.documents.some(d=>d.id===h.fileId))
  }
  assert.throws(()=>read('Admin'),e=>e.status===403)
  assert.equal(project.parcels[0].hold,'Stay details')
})

test('new evidence categories do not automatically become readable by other teams',()=>{
  for(const role of ['Agency','Surveyor','Finance','Rehabilitation','State','National','Auditor']){
    assert.equal(canDownload({role},{actor:'Collector',action:'unreviewed'}),false)
  }
})

test('attachment names are portable and safe for staff devices',()=>{
  const data='data:application/pdf;base64,'+Buffer.from('%PDF-1.4\nTest').toString('base64')
  for(const name of ['CON.pdf','LPT1.pdf','Invalid?.pdf','Private／plan.pdf','Case*.pdf']){
    assert.throws(()=>decodeUpload({name,data}),e=>e.status===400)
  }
  assert.equal(decodeUpload({name:'योजना.pdf',data}).mime,'application/pdf')
})
