import assert from 'node:assert/strict'
import { generateKeyPairSync, randomBytes, sign } from 'node:crypto'
import { mkdtempSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { createServices } from './services.mjs'
import { openStore } from './store.mjs'

const scope = {state:'Gujarat',district:'Anand'}
const collector = {...scope,id:'collector',name:'Collector',role:'Collector'}
const finance = {...scope,id:'finance',name:'Accountant',role:'Finance'}
const national = {id:'national',role:'National',name:'Reviewer'}
const landRow = {projectId:'case',parcelId:'parcel',village:'North',survey:'11',area:2.5,
  ring:[[72,22],[72.1,22],[72.1,22.1],[72,22.1],[72,22]]}
const payment = {treasuryRef:'T-01',amount:1400,recipient:'R-01',action:'pay',occurredOn:'2025-01-01'}
const treasuryRow = {projectId:'case',parcelId:'parcel',...payment}
const exchange = '/api/v1/exchange'
const publication = '/api/v1/publication'
const reminders = '/api/v1/reminders'
const status = n=>e=>e.status===n

function fixture(t,fetchFeed) {
  const store=openStore({dbPath:':memory:',key:randomBytes(32)})
  const temp=mkdtempSync(join(tmpdir(),'bhumi-trust-'))
  const trustFile=join(temp,'sources.json')
  const tokenFile=join(temp,'feed.token')
  writeFileSync(tokenFile,'fixture-token')
  const keys={land:generateKeyPairSync('ed25519'),treasury:generateKeyPairSync('ed25519')}
  writeFileSync(trustFile,JSON.stringify(Object.entries(keys).map(([kind,key])=>({
    ...scope,name:kind+' authority',kind,publicKey:key.publicKey.export({type:'spki',format:'pem'}),
    ...(fetchFeed && kind==='land'?{endpoint:'https://example.invalid/feed',tokenFile}:{}),
  }))))
  const services=createServices(store,{trustFile,fetchFeed})
  t.after(()=>{services.close();store.close();unlinkSync(trustFile);unlinkSync(tokenFile);rmdirSync(temp)})
  store.write({...scope,id:'case',name:'Private case',agency:'Water Board',stage:'Approved',due:'2025-01-01',
    version:1,documents:[],history:[],parcels:[{id:'parcel',survey:'11',area:2.5,village:'North',
      step:'Settlement',awardedAt:'2024-12-30',paid:payment.amount,transactions:[payment]}]})
  function envelope(kind,rows,batch='batch',signer=kind,extra={}){
    const source=kind+' authority'
    const payload=JSON.stringify({...scope,version:1,kind,source,batch,asOf:'2025-01-02',rows,...extra})
    const signature=sign(null,Buffer.from(payload),keys[signer].privateKey).toString('base64')
    return {payload,source,signature}
  }
  return {store,envelope,...services}
}

test('an approved feed verifies before preview and requires a second action to import',async t=>{
  let response,request
  const {envelope,handle,store}=fixture(t,async(url,init)=>{
    request={url,init}
    return Response.json(response)
  })
  const path='/api/v1/pull'
  const input={source:'land authority',url:'https://other.invalid/'}
  await assert.rejects(handle(finance,path,input),status(403))
  response=envelope('land',[landRow],'bad-signer','treasury')
  await assert.rejects(handle(collector,path,input),status(422))
  response=envelope('land',[landRow])
  const signed=await handle(collector,path,input)
  assert.equal(request.url,'https://example.invalid/feed')
  assert.equal(request.init.redirect,'error')
  assert.equal(request.init.headers.authorization,'Bearer fixture-token')
  assert.equal(store.read(collector,'case').parcels[0].boundary,undefined)
  assert.equal(handle(collector,exchange,signed).matched,1)
})

test('signed cadastral revisions reject other signers and jurisdictions and preserve row-level results',t=>{
  const {store,envelope,handle}=fixture(t)
  const apply=body=>handle(collector,exchange,body)
  const signed=envelope('land',[{...landRow,area:9},{...landRow,ring:[[72,22]]},landRow,landRow])
  assert.throws(()=>apply(envelope('land',[landRow],'batch','treasury')),status(422))
  assert.throws(()=>apply(envelope('land',[landRow],'batch','land',{district:'Other'})),status(400))
  assert.throws(()=>handle(finance,exchange,signed),status(403))
  assert.throws(()=>handle({...collector,district:'Other'},exchange,signed),status(403))
  assert.equal(store.read(collector,'case').parcels[0].boundary,undefined)
  const result=apply(signed)
  assert.equal(result.matched,1)
  assert.deepEqual(result.rejected.map(r=>r.row),[1,2,4])
  assert.deepEqual(apply(signed),result)
  assert.throws(()=>apply(envelope('land',[landRow])),status(409))
  assert.equal(apply(envelope('land',[landRow],'same-day')).matched,0)
  const p=store.read(collector,'case')
  assert.equal(p.version,2)
  assert.equal(p.history.length,1)
  assert.deepEqual(p.parcels[0].boundary,{source:'land authority',ring:landRow.ring,asOf:'2025-01-02',batch:'batch'})
  assert.deepEqual(handle({...collector,district:'Other'},exchange),{sources:[],batches:[],feeds:[]})
})

test('signed treasury statements reconcile exact matches without changing money or status',t=>{
  const {store,envelope,handle}=fixture(t)
  const before=store.read(finance,'case')
  const apply=body=>handle(finance,exchange,body)
  assert.throws(()=>apply(envelope('treasury',[treasuryRow],'batch','land')),status(422))
  const signed=envelope('treasury',[{...treasuryRow,amount:1},{...treasuryRow,recipient:'R-02'},treasuryRow,treasuryRow])
  const result=apply(signed)
  assert.equal(result.matched,1)
  assert.deepEqual(result.rejected.map(r=>r.row),[1,2,4])
  assert.deepEqual(apply(signed),result)
  assert.deepEqual(handle(finance,exchange).batches,[result])
  assert.throws(()=>handle(national,exchange),status(403))
  assert.deepEqual(store.read(finance,'case'),before)
})

test('public snapshots require explicit national approval of current totals and never auto-update',t=>{
  const {store,handle,published}=fixture(t)
  const {tag,totals}=handle(national,publication)
  const approval={tag,approved:true,notice:'  Approved notice  '}
  assert.throws(()=>handle(collector,publication,approval),status(403))
  assert.throws(()=>handle(national,publication,{...approval,approved:false}),status(403))
  store.bump()
  assert.throws(()=>handle(national,publication,approval),status(409))
  assert.equal(published().totals,null)
  const saved=handle(national,publication,{...approval,tag:handle(national,publication).tag})
  assert.deepEqual(totals,{projects:1,proposed:2.5,acquired:2.5,possession:0})
  assert.deepEqual(saved,{at:saved.at,totals,notice:'Approved notice'})
  const p=store.read(collector,'case')
  p.parcels[0].possessedAt='2025-02-04'
  store.write(p)
  assert.equal(handle(national,publication).totals.possession,2.5)
  assert.deepEqual(published(),saved)
})

test('public notices reject likely personal identifiers without echoing or replacing the approved release',t=>{
  const {store,handle,published}=fixture(t)
  const {tag}=handle(national,publication)
  const submit=notice=>handle(national,publication,{tag,notice,approved:true})
  const initial=submit('राष्ट्रीय बुलेटिन · 27 December 2026 · 12.5 hectares')
  const audits=()=>store.db.prepare('SELECT count(*) AS n FROM audit').get().n
  const before=audits()
  for(const notice of [
    'person@example.invalid','person＠example.invalid','+91 (000) 000-0000','०००० ०००० ००००',
    '0000\u200b0000\u200b0000','000000000', 'ABCDE0000Z','TEST0000001','ABC0000000',
    'F-01','LA-2026-ABCDE12345','22.560000, 72.940000','https://example.invalid/help',
    'A'.repeat(43),'ULPIN: ABC45678','AB12CD34EF56GH','Treasury reference: T-011',
  ]){
    assert.throws(()=>submit(notice),e=>e.status===422&&!e.message.includes(notice))
  }
  assert.equal(audits(),before)
  assert.deepEqual(published(),initial)
  assert.equal(submit('').notice,'')
})

test('anonymous reads allowlist public fields and suppress legacy sensitive text without mutating storage',t=>{
  const {store,handle,published}=fixture(t)
  const {totals}=handle(national,publication)
  const at=new Date().toISOString()
  const record={at,totals:{...totals,privateDetails:['internal']},notice:'person@example.invalid',reviewer:'Private name'}
  const insert=store.db.prepare('INSERT OR REPLACE INTO disclosures VALUES(1,?)')
  const saved=store.seal(record,'disclosure')
  insert.run(saved)
  const clean={at,totals,notice:''}
  assert.deepEqual(published(),clean)
  const review=handle(national,publication)
  assert.equal(review.noticeWithheld,true)
  assert.deepEqual(review.published,clean)
  assert.equal(store.db.prepare('SELECT data FROM disclosures').get().data,saved)
  insert.run(store.seal({...record,totals:{...totals,projects:'private text'}},'disclosure'))
  assert.deepEqual(published(),{at:null,totals:null,notice:''})
})

test('outbound alerts require a trusted HTTPS configuration and carry only routing and generic copy',async t=>{
  const {store}=fixture(t)
  const gateway={url:'https://alerts.example.invalid/send',token:'fixture-only'}
  for(const invalid of [
    {url:'http://alerts.example.invalid'}, {url:'https://user@alerts.example.invalid'},
    {url:'https://alerts.example.invalid/#fragment'}, {token:' '}, {token:'bad\nvalue'},
  ])assert.throws(()=>createServices(store,{alertGateway:{...gateway,...invalid}}),/reminder gateway/)
  const calls=[]
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    calls.push({url,init})
    return new Response(null,{status:204})
  })
  const service=createServices(store,{alertGateway:gateway})
  try{
    service.startWorker()
    await new Promise(resolve=>setImmediate(resolve))
    assert.equal(calls.length,1)
    const [{url,init}]=calls
    assert.equal(url,gateway.url)
    assert.equal(init.redirect,'error')
    assert.deepEqual(JSON.parse(init.body),{...scope,event:'escalation',role:'State',
      message:'There is a deadline update in BhumiSetu. Sign in to review your tasks.'})
    assert.equal(service.handle(national,reminders).items[0].delivery,'Gateway accepted')
  }finally{service.close()}
})

test('deadline reminders are deduplicated, scoped by jurisdiction and escalated to the state',t=>{
  const {store,handle}=fixture(t)
  const outside={...collector,district:'Other'}
  assert.deepEqual(handle(outside,reminders).items,[])
  const first=handle(collector,reminders)
  assert.equal(first.items.length,1)
  assert.equal(first.items[0].event,'escalation')
  assert.equal(first.items[0].role,'State')
  assert.equal(first.items[0].project,'case')
  assert.deepEqual(handle(national,reminders),first)
  const due=new Date(Date.now()+19800000).toISOString().slice(0,10)
  const next=new Date(Date.now()+19800000+86400000).toISOString().slice(0,10)
  const p=store.read(collector,'case')
  store.write({...p,id:'today',name:'Today',due})
  store.write({...p,id:'revision',name:'Returned case',stage:'Returned',correctionDue:next})
  store.write({...p,id:'closed',name:'Closed case',stage:'Closed'})
  const {items}=handle(collector,reminders)
  assert.equal(items.length,3)
  assert.equal(items.find(i=>i.event==='due').role,'Collector')
  assert.equal(items.find(i=>i.event==='reminder').role,'Agency')
  assert.deepEqual(handle(outside,reminders).items,[])
})
