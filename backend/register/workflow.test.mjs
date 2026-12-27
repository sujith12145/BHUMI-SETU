import test from 'node:test'
import assert from 'node:assert/strict'
import {applyCommand, newProject, RegisterError} from './workflow.mjs'

const at='2026-12-25T10:00:00.000Z'
const agency={role:'Agency',id:'submitter',name:'Agency officer'}
const collector={role:'Collector',id:'reviewer',name:'District officer'}
const surveyor={role:'Surveyor',id:'surveyor',name:'Field officer'}
const finance={role:'Finance',id:'finance',name:'Finance officer'}
const rr={role:'Rehabilitation',id:'rr',name:'Rehabilitation officer'}
const gps={lat:null,lng:null,accuracy:null,time:at}
const household={code:'f-01',displaced:true,benefits:['Housing','Relocation']}
const parcel={survey:'12/A',village:'East',area:2.5,familyLinks:[household]}
const proposal={name:'Test canal',purpose:'Irrigation',agency:'Water board',district:'Anand',state:'Gujarat',
  due:'2027-01-05',sector:'Irrigation',parcels:[parcel]}
const file={name:'test.pdf',data:'data:application/pdf;base64,JVBERi0='}
const doc={note:'Verified on site',file,occurredOn:'2026-12-24'}
const proceedings={...doc,consultation:'Hearing 1',assessment:'Report 1',consent:'Record 1'}
const award={...doc,amount:100,allocations:[{recipient:'A',amount:60},{recipient:'B',amount:40}]}
const payment={...doc,amount:60,recipient:'A',treasuryRef:'T-01'}
const delivery={...doc,familyCode:'F-01',benefit:'Housing'}
const failure=(expected)=>e=>e instanceof RegisterError&&expected.test(e.message)
function fixture(input=proposal){
  const p=newProject(input,at)
  const act=(actor,action,values={},i)=>{
    applyCommand(p,actor.role,{version:p.version,action,parcelId:i==null?undefined:p.parcels[i].id,...values},at,actor)
    return p.history[0]
  }
  const begin=()=>{act(agency,'submit',{file});act(collector,'approve',{note:'Approved'})}
  const notify=i=>{
    act(surveyor,'survey',{note:'Field survey',gps},i)
    act(collector,'consult',proceedings,i)
    act(collector,'notify',doc,i)
  }
  return {p,act,begin,notify}
}

test('a signed plan, a reason and independent review are required for the secure route',()=>{
  const {p,act}=fixture()
  assert.throws(()=>act(agency,'submit'),failure(/supporting record/))
  const first=act(agency,'submit',{file})
  assert.equal(first.userId,agency.id)
  assert.equal(first.ruleVersion,p.ruleVersion)
  assert.throws(()=>act(collector,'approve'),failure(/Decision note/))
  assert.throws(()=>act({...collector,id:agency.id},'approve',{note:'Not independent'}),failure(/own case/))
  assert.throws(()=>act(agency,'approve',{note:'Wrong role'}),failure(/role/))
  assert.throws(()=>applyCommand(p,'Collector',{action:'approve',version:1},at),failure(/verified identity/))
  assert.throws(()=>act(collector,'return',{note:'Fix area',due:'2026-12-23'}),failure(/today/))
  act(collector,'return',{note:'Fix area',due:'2026-12-30'})
  assert.equal(p.correctionDue,'2026-12-30')
  const revised={...proposal,parcels:[{...parcel,area:3}]}
  const revision={proposal:revised,note:'Revised plan',file}
  assert.throws(()=>act(agency,'resubmit',{...revision,proposal:{...revised,district:'Other'}}),failure(/jurisdiction/))
  const id=p.parcels[0].id
  const second=act(agency,'resubmit',revision)
  assert.equal(p.parcels[0].id,id)
  assert.equal(first.proposal.parcels[0].area,2.5)
  assert.equal(second.proposal.parcels[0].area,3)
  assert.equal(p.correctionDue,undefined)
  act(collector,'approve',{note:'Checked revised plan'})
  assert.throws(()=>act(collector,'extend',{...doc,due:p.due}),failure(/later target/))
  act(collector,'extend',{...doc,due:'2027-02-28'})
  assert.equal(p.originalDue,proposal.due)
  assert.equal(p.due,'2027-02-28')
})

test('stays, proceedings, objections, award allocations and event chronology are enforced',()=>{
  const {p,act,begin}=fixture()
  begin()
  act(collector,'hold',doc,0)
  assert.throws(()=>act(surveyor,'survey',{note:'Survey',gps},0),failure(/stay/))
  act(collector,'release',doc,0)
  act(surveyor,'survey',{note:'Survey',gps},0)
  assert.equal(p.parcels[0].gps.lat,null)
  assert.throws(()=>act(collector,'notify',doc,0),failure(/consultation/))
  assert.throws(()=>act(collector,'consult',{...proceedings,consent:''},0),failure(/consent/))
  act(collector,'consult',proceedings,0)
  assert.throws(()=>act(collector,'notify',{...doc,occurredOn:'2026-12-23'},0),failure(/cannot precede/))
  assert.throws(()=>act(collector,'notify',{...doc,occurredOn:'2030-12-23'},0),failure(/future/))
  act(collector,'notify',doc,0)
  act(collector,'object',doc,0)
  assert.throws(()=>act(collector,'award',award,0),failure(/objection/))
  assert.throws(()=>act(collector,'resolve',doc,0),failure(/hearing/))
  act(collector,'hearing',doc,0)
  act(collector,'resolve',doc,0)
  assert.throws(()=>act(collector,'award',{...award,amount:120},0),failure(/shares/))
  assert.throws(()=>act(collector,'award',{...award,allocations:[{recipient:'A',amount:50},{recipient:'a',amount:50}]},0),failure(/Combine/))
  act(collector,'award',award,0)
  assert.equal(p.parcels[0].step,'Settlement')
})

test('treasury references, recipient balances, reversals, benefits, handover and closure',()=>{
  const {p,act,begin,notify}=fixture()
  begin()
  notify(0)
  act(collector,'award',award,0)
  const t=p.parcels[0]
  for (const action of ['failed','tender','deposit']) act(finance,action,{...payment,treasuryRef:'T-'+action},0)
  assert.deepEqual([t.failed,t.tendered,t.deposited,t.paid],[60,60,60,0])
  assert.throws(()=>act(finance,'pay',{...payment,amount:61},0),failure(/recipient/))
  act(finance,'pay',payment,0)
  assert.throws(()=>act(finance,'pay',{...payment,recipient:'B',amount:40},0),failure(/already/))
  act(finance,'pay',{...payment,recipient:'B',amount:40,treasuryRef:'T-02'},0)
  assert.equal(t.step,'Settlement')
  assert.equal(act(rr,'rehabilitate',delivery,0).amount,0)
  assert.throws(()=>act(rr,'rehabilitate',delivery,0),failure(/already/))
  assert.equal(act(rr,'rehabilitate',{...delivery,benefit:'Relocation'},0).amount,1)
  assert.equal(t.step,'Possession')
  const reversal={...payment,priorRef:'T-01',treasuryRef:'R-01',amount:45}
  act(finance,'reverse',reversal,0)
  assert.equal(t.step,'Settlement')
  assert.equal(t.paid,55)
  assert.throws(()=>act(finance,'reverse',{...reversal,treasuryRef:'R-02'},0),failure(/balance/))
  assert.throws(()=>act(collector,'possess',doc,0),failure(/stage/))
  act(finance,'pay',{...payment,amount:45,treasuryRef:'T-03'},0)
  act(collector,'possess',doc,0)
  assert.throws(()=>act(collector,'close',{note:'Before receipt'}),failure(/handover/))
  act(agency,'handover',doc,0)
  act(collector,'close',{note:'Received signed receipt'})
  assert.equal(p.stage,'Closed')
  assert.throws(()=>act(agency,'upload',{file}),failure(/read-only/))
})

test('family codes are deduplicated across parcels and all linked parcels await delivery',()=>{
  const second={...parcel,survey:'13',familyLinks:[{...household,code:'F-01'}]}
  const both={...proposal,parcels:[parcel,second]}
  assert.throws(()=>fixture({...proposal,parcels:[parcel,{...second,familyLinks:[{...household,displaced:false}]}]}),failure(/same displacement/))
  const {p,act,begin,notify}=fixture(both)
  begin()
  assert.deepEqual(p.parcels.map(t=>[t.families,t.displaced,t.entitled,t.pendingLinked]),[[1,1,1,0],[0,0,0,1]])
  for(const i of [0,1]){
    notify(i)
    act(collector,'award',{...award,amount:60,allocations:award.allocations.slice(0,1)},i)
    act(finance,'pay',{...payment,treasuryRef:'TEST-'+i},i)
  }
  assert.throws(()=>act(rr,'rehabilitate',delivery,1),failure(/benefit due/))
  act(rr,'rehabilitate',delivery,0)
  assert.deepEqual(p.parcels.map(t=>t.step),['Settlement','Settlement'])
  act(rr,'rehabilitate',{...delivery,benefit:'Relocation',occurredOn:'2026-12-25'},0)
  assert.deepEqual(p.parcels.map(t=>[t.step,t.settled]),[['Possession',1],['Possession',0]])
  assert.throws(()=>act(collector,'possess',doc,1),failure(/benefit delivery/))
})
