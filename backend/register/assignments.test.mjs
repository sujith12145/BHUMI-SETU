import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {generateSync} from 'otplib'
import {createRegisterMiddleware} from './index.mjs'
import {openStore} from './store.mjs'

const scope={state:'Gujarat',district:'Anand'}
const register='v1/register'
const roster='v1/surveyors'
const file={name:'Site.pdf',data:'data:application/pdf;base64,'+Buffer.from('%PDF-1.4\nSynthetic document\n%%EOF').toString('base64')}
const proposal=name=>({
  requestId:randomUUID(),file,
  proposal:{...scope,agency:'Canal board',name,sector:'Irrigation',purpose:'Synthetic district plan',due:'2098-02-01',
    parcels:['1A','1B'].map(survey=>({village:'North',survey,area:2.25,familyLinks:[]}))},
})

async function fixture(t){
  const api=createRegisterMiddleware({dbPath:':memory:',key:randomBytes(32)})
  const server=createServer(api).listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(async()=>{await new Promise(resolve=>server.close(resolve));api.close()})
  const origin='http://127.0.0.1:'+server.address().port
  async function call(path,who,body,status=200,headers={}){
    const response=await fetch(origin+'/api/'+path,{
      method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,
      headers:{...(body?{origin,'Content-Type':'application/json'}:{}),
        ...(who?{cookie:who.cookie,'x-csrf-token':who.csrf}:{}),...headers},
    })
    assert.equal(response.status,status,[who?.role||'Guest',path.split('?')[0],body?.action].join(' '))
    assert.match(response.headers.get('cache-control'),/no-store/)
    if(status===304)return
    const result=await response.json()
    if(path==='auth/activate')return {...result.user,csrf:result.csrf,cookie:response.headers.get('set-cookie').split(';')[0]}
    return result
  }
  async function activate({token}){
    const {secret}=await call('auth/enroll',null,{token})
    return call('auth/activate',null,{token,code:generateSync({secret}),password:randomUUID()})
  }
  const admin=await activate(api.bootstrap('Test admin','root@example.test'))
  const invite=(name,role,location=scope)=>call('auth/invite',admin,{name,email:name+'@example.test',role,...location})
  const create=async(...args)=>activate(await invite(...args))
  const agency=await create('Owner','Agency',{...scope,agency:'Canal board'})
  const collector=await create('Collector','Collector')
  return {call,admin,invite,create,agency,collector}
}

test('deadline refreshes notice new cases without duplicating reminders or crossing jurisdictions',async t=>{
  const {call,agency,collector,create}=await fixture(t)
  const outside=await create('Neighbour','Collector',{...scope,district:'Bharuch'})
  const deadlines=async user=>(await call('v1/reminders',user)).items.map(item=>item.project)
  assert.deepEqual(await deadlines(collector),[])
  const ids=[]
  for(const name of ['Irrigation East','Irrigation West']){
    const plan=proposal(name)
    plan.proposal.due=new Date(Date.now()+3*86400000).toISOString().slice(0,10)
    ids.unshift((await call(register,agency,plan)).id)
    assert.deepEqual(await deadlines(outside),[])
    assert.deepEqual(await deadlines(collector),ids)
    assert.deepEqual(await deadlines(agency),ids)
  }
})

test('large hosted registers require paging, including when the row count is small but the payload is large',t=>{
  const store=openStore({dbPath:':memory:',key:randomBytes(32)})
  t.after(()=>store.close())
  const agency={id:randomUUID(),role:'Agency',email:'owner@example.test',name:'Owner',...scope,agency:'Canal board'}
  const national={id:randomUUID(),role:'National'}
  const tooLarge=error=>error.status===413&&error.message.includes('/page')
  const p=store.save(agency,undefined,proposal('First'))
  assert.equal(store.list(national,true).length,1)
  const statement=store.db.prepare('UPDATE projects SET data=? WHERE id=?')
  const original=store.read(agency,p.id)
  statement.run(store.seal({...original,padding:'x'.repeat(4*1024*1024)},'case:'+p.id),p.id)
  assert.throws(()=>store.list(national,true),tooLarge)
  statement.run(store.seal(original,'case:'+p.id),p.id)
  for(let n=1;n<=250;n++)store.save(agency,undefined,proposal('Extra '+n))
  assert.throws(()=>store.list(national,true),tooLarge)
  assert.equal(store.page(national,new URLSearchParams()).projects.length,100)
  assert.equal(store.list(national).length,251)
})

test('collectors assign active district surveyors and reassign each parcel without transferring other work',async t=>{
  const {call,admin,invite,create,agency,collector}=await fixture(t)
  const a=await create('Anu','Surveyor')
  const b=await create('Bina','Surveyor',{...scope,district:'ANAND'})
  const outside=await create('Other','Surveyor',{...scope,district:'Bharuch'})
  await invite('Pending','Surveyor')
  const person=({id,name})=>({id,name})
  assert.deepEqual((await call(roster,collector)).staff,[person(a),person(b)])
  for(const who of [agency,admin,a,outside])await call(roster,who,null,403)
  for(const who of [collector,admin,a])await call(register,who,proposal('Forbidden'),403)
  let p=await call(register,agency,proposal('Assignment test'))
  const route=register+'/'+p.id
  const [one,two]=p.parcels.map(x=>x.id)
  const gps={lat:22.56,lng:72.94,accuracy:3,time:new Date().toISOString()}
  async function act(who,action,parcelId,details,status=200){
    const body={action,requestId:randomUUID(),note:'Synthetic decision',parcelId,version:p.version,...details}
    const result=await call(route,who,body,status)
    if(status===200){
      assert.equal(result.version,p.version+1)
      assert.equal(result.history[0].userId,who.id)
      p=result
    }
  }
  await act(collector,'assign',one,{surveyorId:a.id},409)
  await act(collector,'approve',undefined,{surveyorId:outside.id},403)
  await act(collector,'approve',undefined,{surveyorId:agency.id},403)
  await act(collector,'approve',undefined,{surveyorId:a.id,surveyorName:'Unverified'})
  assert.ok(p.parcels.every(x=>x.surveyorId===a.id&&x.surveyorName===a.name))
  await act(agency,'assign',one,{surveyorId:b.id},403)
  await act(b,'survey',one,{gps},403)
  await act(outside,'survey',one,{gps},404)
  await act(b,'upload',one,{file},403)
  await act(b,'upload',undefined,{file},403)
  await act(a,'upload',two,{file})
  const stale=p.version
  await act(collector,'assign',one,{surveyorId:b.id})
  assert.equal(p.parcels[1].surveyorId,a.id)
  await act(a,'survey',one,{gps,version:stale},409)
  await act(a,'survey',one,{gps},403)
  await act(b,'upload',two,{file},403)
  await act(b,'upload',one,{file})
  await act(b,'survey',one,{gps})
  assert.equal(p.parcels[0].step,'Notification')
  await act(collector,'assign',one,{surveyorId:''},409)
  await call('auth/disable',admin,{id:a.id})
  assert.deepEqual((await call(roster,collector)).staff,[person(b)])
  await act(a,'survey',two,{gps},401)
  await act(collector,'assign',two,{surveyorId:''})
  assert.equal(p.parcels[1].surveyorId,undefined)
  await act(collector,'assign',two,{surveyorId:a.id},403)
  await act(b,'survey',two,{gps})
  assert.ok(p.parcels.every(x=>x.step==='Notification'))
  assert.deepEqual(p.history.filter(h=>h.action==='assign').map(h=>h.surveyorName),['District pool',b.name])
  const [redacted]=await call(register,agency)
  assert.ok(redacted.parcels.every(x=>!x.surveyorId&&!x.surveyorName))
  assert.ok(redacted.history.every(h=>!h.surveyorId&&!h.surveyorName))
  const events=(await call('auth/audit',admin)).events
  assert.equal(events.filter(e=>e.action==='assign'&&e.project===p.id).length,2)
})

test('register pages bind cursors to staff and snapshot, with scoped incremental refresh and expiry',async t=>{
  const {call,agency,collector,create}=await fixture(t)
  const other=await create('Other','Collector',{...scope,district:'Bharuch'})
  const page=register+'/page?limit=1'
  const first=await call(register,agency,proposal('Original'))
  const second=await call(register,agency,proposal('Second'))
  const head=await call(page,collector)
  assert.equal(head.projects[0].id,second.id)
  assert.ok(head.nextCursor&&head.sync&&!head.partial)
  const next=page+'&cursor='+head.nextCursor
  const delta=page+'&since='+head.sync
  const empty=await call(page,other)
  await call(page,collector,null,304,{'if-none-match':head.tag})
  for(const who of [agency,other]){
    await call(next,who,null,400)
    await call(delta,who,null,400)
  }
  await call(page+'&cursor='+head.sync,collector,null,400)
  await call(page+'&since='+head.nextCursor,collector,null,400)
  await call(next.replace('limit=1','limit=2'),collector,null,409)
  await call(next+'&since='+head.sync,collector,null,400)
  await call(page+'&cursor='+(head.nextCursor[0]==='A'?'B':'A')+head.nextCursor.slice(1),collector,null,400)
  await call(register+'/page?limit=101',collector,null,400)
  const third=await call(register,agency,proposal('Third'))
  const approve={requestId:randomUUID(),action:'approve',version:first.version,note:'Reviewed'}
  await call(register+'/'+first.id,collector,approve)
  const tail=await call(next,collector)
  assert.equal(tail.tag,head.tag)
  assert.equal(tail.nextCursor,null)
  assert.deepEqual(tail.projects.map(x=>x.id),[first.id])
  const updates=await call(delta,collector,null,200,{'if-none-match':head.tag})
  assert.ok(updates.partial&&updates.nextCursor)
  assert.notEqual(updates.tag,head.tag)
  assert.equal(updates.projects[0].stage,'Approved')
  const last=await call(page+'&cursor='+updates.nextCursor,collector)
  assert.ok(last.partial&&!last.nextCursor)
  assert.deepEqual(last.projects.map(x=>x.id),[third.id])
  assert.deepEqual((await call(page+'&since='+last.sync,collector)).projects,[])
  assert.deepEqual((await call(page+'&since='+empty.sync,other)).projects,[])
  t.mock.timers.enable({apis:['Date'],now:Date.now()})
  t.mock.timers.tick(16*60*1000)
  await call(next,collector,null,409)
})
