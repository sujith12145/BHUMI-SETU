import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import test from 'node:test'
import { generateSync } from 'otplib'
import { createVault } from './vault.mjs'
import { createAuth } from './auth.mjs'
import { windowProtocol } from '../rotate-local.mjs'

const password = 'A long test passphrase for a local fixture'
const officer = {name:'Field officer', email:'field@example.test', role:'Surveyor', state:'Gujarat', district:'Anand'}
const minute = 60_000
const denied = status => e => e.status === status
function fixture(t, overrides={}) {
  t.mock.timers.enable({apis:['Date'],now:Date.now()})
  const events = []
  const db = new DatabaseSync(':memory:')
  t.after(()=>db.close())
  const options = { db, vault:createVault(randomBytes(32)), secure:true,
    audit:(user,action,detail)=>events.push({user:user?.id,action,detail}),...overrides }
  const auth = createAuth(options)
  async function call(route, body, session, handler=auth) {
    let cookie=''
    const req = {method:body ? 'POST' : 'GET',headers:{
      cookie:session?.cookie,'x-csrf-token':session?.csrf,
    }}
    const res = {setHeader:(key,value)=>{
      assert.equal(key,'Set-Cookie')
      if(options.secure)assert.match(value,/^__Host-bhumi=.*; Path=\/; HttpOnly; SameSite=Strict; Secure/)
      cookie=value.split(';')[0]
    }}
    const result=await handler.handle(req,res,'/api/auth/'+route,body)
    return cookie ? {...result,cookie} : result
  }
  async function activate(invite=auth.bootstrap()) {
    const {secret,uri,email} = await call('enroll',invite)
    assert.equal(new URL(uri).searchParams.get('secret'),secret)
    const code = generateSync({secret})
    const session = await call('activate',{token:invite.token,code,password})
    assert.equal(email,session.user.email)
    return {session,secret,code}
  }
  return {auth,db,call,activate,events,reopen:()=>createAuth(options)}
}

test('a pending operator code survives requests, cancellation, invalid approval and restarts',async t=>{
  const {auth,call,reopen,events,db}=fixture(t,{localPairing:true,secure:false})
  const old=auth.bootstrap('Pilot owner','owner@example.test')
  const pair=await call('pair-request',{})
  assert.match(pair.code,/^[A-Z2-9]{4}-[A-Z2-9]{4}$/)
  assert.equal((await call('pair-status',pair)).approved,false)
  await assert.rejects(call('enroll',{token:pair.ticket}),denied(401))
  await assert.rejects(call('enroll',{token:pair.code}),denied(401))
  assert.throws(()=>auth.approvePair('invalid'),denied(400))
  assert.equal((await call('session')).setupExpiresAt,old.expiresAt)
  const state=JSON.stringify([events,db.prepare('SELECT * FROM auth_pairing').all()])
  for(const value of [pair.code,pair.ticket,old.token])assert.equal(state.includes(value),false)
  await call('pair-cancel',pair)
  assert.throws(()=>reopen().approvePair(pair.code),denied(400))
  const wrapped=' '+old.token.slice(0,12)+'\n\t'+old.token.slice(12)+' '
  assert.equal((await call('enroll',{token:wrapped},undefined,reopen())).email,'owner@example.test')
})

test('CLI pairing approves only the matching browser, with independent MFA and no reuse',async t=>{
  const {auth,call,activate,reopen}=fixture(t,{localPairing:true,secure:false})
  const old=auth.bootstrap('Pilot owner','owner@example.test')
  const other=await call('pair-request',{})
  const pair=await call('pair-request',{})
  reopen().approvePair(pair.code.replace('-',' ').toLowerCase())
  assert.equal((await call('pair-status',pair)).approved,true)
  await assert.rejects(call('pair-status',other),denied(410))
  await assert.rejects(call('enroll',old),denied(401))
  await assert.rejects(call('activate',{token:pair.ticket,password,code:'no-factor'}),denied(401))
  const {session}=await activate({token:pair.ticket})
  assert.equal(session.user.role,'Admin')
  assert.equal(session.user.email,'owner@example.test')
  assert.throws(()=>auth.approvePair(pair.code),denied(409))
  await assert.rejects(call('pair-request',{}),denied(409))
  await assert.rejects(call('enroll',{token:pair.ticket}),denied(401))
})

test('local pairing expires and cannot be enabled on a production endpoint',async t=>{
  const {auth,call}=fixture(t,{localPairing:true,secure:false})
  const first=await call('pair-request',{})
  t.mock.timers.tick(5*minute)
  assert.throws(()=>auth.approvePair(first.code),denied(400))
  await assert.rejects(call('pair-status',first),denied(410))
  const pair=await call('pair-request',{})
  auth.approvePair(pair.code)
  t.mock.timers.tick(15*minute)
  await assert.rejects(call('enroll',{token:pair.ticket}),denied(401))
})
test('HTTPS cannot accept a local operator grant even if pairing is configured',async t=>{
  const {auth,call}=fixture(t,{localPairing:true,secure:true})
  await assert.rejects(call('pair-request',{}),denied(404))
  await assert.rejects(call('pair-status',{}),denied(404))
  assert.throws(()=>auth.approvePair('12345678'),denied(403))
})

test('fresh QR labels, a visible server clock and grouped six-digit codes work on replacement setup',async t=>{
  const {auth,call}=fixture(t,{localPairing:true,secure:false})
  const first=auth.bootstrap()
  const old=await call('enroll',first)
  const pair=await call('pair-request',{})
  auth.approvePair(pair.code)
  const token=pair.ticket
  const entry=await call('enroll',{token})
  assert.notEqual(entry.label,old.label)
  assert.notEqual(entry.secret,old.secret)
  const url=new URL(entry.uri)
  assert.equal(url.protocol,'otpauth:')
  assert.equal(url.host,'totp')
  assert.equal(decodeURIComponent(url.pathname),'/BhumiSetu:'+entry.label)
  assert.equal(url.searchParams.get('issuer'),'BhumiSetu')
  assert.equal(entry.serverTime,Date.now())
  assert.equal(entry.expiresAt,entry.serverTime+15*minute)
  t.mock.timers.tick(2500)
  assert.deepEqual(await call('time'),{serverTime:Date.now()})
  const code=generateSync({secret:entry.secret})
  await assert.rejects(call('activate',{token:first.token,password,code}),denied(401))
  await assert.rejects(call('activate',{token,password:'short',code}),denied(400))
  const grouped=code.slice(0,3)+'\u00a0'+code.slice(3)
  const active=await call('activate',{token,password,code:grouped})
  assert.equal(active.user.role,'Admin')
  await assert.rejects(call('login',{email:entry.email,password,code}),denied(401))
})

test('device and server time must agree for activation, past the one-step grace period codes fail',async t=>{
  const {auth,call}=fixture(t)
  const {token}=auth.bootstrap()
  const {secret}=await call('enroll',{token})
  const at=epoch=>generateSync({secret,epoch})
  let epoch=Math.floor(Date.now()/1000)
  // Choose distinct time steps even in case of a chance six-digit collision.
  while(new Set([-90,-30,0,90].map(offset=>at(epoch+offset))).size<4){
    t.mock.timers.tick(30000)
    epoch+=30
  }
  for(const offset of [-90,90]){
    await assert.rejects(call('activate',{token,password,code:at(epoch+offset),serverTime:(epoch+offset)*1000}),
      e=>e.status===401&&/automatic date and time/.test(e.message))
  }
  const active=await call('activate',{token,password,code:at(epoch-30)})
  assert.equal(active.user.role,'Admin')
  await assert.rejects(call('login',{email:active.user.email,password,code:at(epoch-30)}),denied(401))
  assert.equal((await call('login',{email:active.user.email,password,code:at(epoch)})).user.id,active.user.id)
})

test('one-time setup, password policy, session identity, no raw account secrets in storage',async t=>{
  const {auth,db,call,events,activate,reopen}=fixture(t)
  assert.equal((await call('session')).setup,true)
  const first=auth.bootstrap()
  const invite=auth.bootstrap('Initial administrator','admin@example.test')
  await assert.rejects(call('enroll',first),denied(401))
  await assert.rejects(call('activate',{...invite,password:'short',code:'000000'}),denied(400))
  const {session,secret}=await activate(invite)
  assert.equal(session.user.role,'Admin')
  assert.equal(session.user.email,'admin@example.test')
  assert.equal((await call('session')).setup,false)
  assert.throws(()=>auth.bootstrap(),denied(409))
  await assert.rejects(call('enroll',invite),denied(401))
  const restored = await call('session',undefined,session,reopen())
  assert.deepEqual(restored.user,session.user)
  assert.equal(restored.csrf,session.csrf)
  const stored = JSON.stringify([
    db.prepare('SELECT * FROM auth_accounts').all(),
    db.prepare('SELECT * FROM auth_sessions').all(),events
  ])
  for (const secretValue of [invite.token,secret,session.user.email,password,session.csrf,session.cookie.split('=')[1]]) {
    assert.equal(stored.includes(secretValue),false)
  }
  const req={method:'POST',headers:{cookie:session.cookie,'x-csrf-token':session.csrf,'x-demo-role':'Collector'}}
  assert.equal(auth.principal(req).role,'Admin')
  assert.throws(()=>auth.principal({method:'POST',headers:{cookie:session.cookie}}),denied(403))
  assert.throws(()=>auth.principal({method:'GET',headers:{cookie:session.cookie+'; '+session.cookie}}),denied(401))
})

test('MFA requires both factors, each time step is single-use even under concurrent logins',async t=>{
  const {activate,call}=fixture(t)
  const {session,secret,code}=await activate()
  const email=session.user.email.toUpperCase()
  await assert.rejects(call('login',{email,password,code}),denied(401))
  t.mock.timers.tick(minute)
  const next={email,password,code:generateSync({secret})}
  await assert.rejects(call('login',{...next,password:'a different passphrase'}),denied(401))
  await assert.rejects(call('login',{...next,code:''}),denied(401))
  const results=await Promise.allSettled([call('login',next),call('login',next)])
  assert.equal(results.filter(x=>x.status==='fulfilled').length,1)
  const other=results.find(x=>x.status==='fulfilled').value
  assert.notEqual(other.cookie,session.cookie)
  await assert.rejects(call('logout',{}, {...other,csrf:session.csrf}),denied(403))
  await call('logout-all',{},other)
  assert.equal((await call('session',undefined,session)).user,null)
  assert.equal((await call('session',undefined,other)).user,null)
})

test('admin-only role assignment, scope validation, invitation expiry, reset, revoke and disable',async t=>{
  const {activate,call}=fixture(t)
  let {session:admin,secret}=await activate()
  for(const overrides of [{role:'Owner'},{state:'Bad state'},{district:''},{role:'Agency'},{email:'a'}]) {
    await assert.rejects(call('invite',{...officer,...overrides},admin),denied(400))
  }
  const invite=await call('invite',officer,admin)
  await assert.rejects(call('invite',{...officer,email:officer.email.toUpperCase()},admin),denied(409))
  const entry=(await call('users',undefined,admin)).users.find(u=>u.email===officer.email)
  assert.equal(entry.status,'pending')
  t.mock.timers.tick(24*60*minute)
  await assert.rejects(call('enroll',invite),denied(401))
  admin=await call('login',{email:admin.user.email,password,code:generateSync({secret})})
  const target={id:entry.id}
  const fresh=await call('reset',target,admin)
  const {session:staff}=await activate(fresh)
  assert.deepEqual(staff.user,{...officer,...target,agency:''})
  await assert.rejects(call('users',undefined,staff),denied(403))
  await assert.rejects(call('invite',officer,staff),denied(403))
  for (const route of ['reset','disable','revoke']) {
    await assert.rejects(call(route,{id:admin.user.id},admin),denied(403))
  }
  await call('revoke',target,admin)
  assert.equal((await call('session',undefined,staff)).user,null)
  const reset=await call('reset',target,admin)
  const {session:replacement}=await activate(reset)
  await call('disable',target,admin)
  assert.equal((await call('session',undefined,replacement)).user,null)
  await assert.rejects(call('reset',target,admin),denied(404))
  const next=await call('invite',officer,admin)
  assert.notEqual(next.token,reset.token)
})

test('touch extends idle expiry up to an absolute eight hours, reads never extend sessions',async t=>{
  const {activate,call}=fixture(t)
  const {session,secret}=await activate()
  t.mock.timers.tick(29*minute)
  assert.equal((await call('session',undefined,session)).expiresAt,session.expiresAt)
  t.mock.timers.tick(minute)
  await assert.rejects(call('touch',{},session),denied(401))
  const active=await call('login',{email:session.user.email,password,code:generateSync({secret})})
  for(let i=1;i<24;i++){
    t.mock.timers.tick(20*minute)
    const fresh=await call('touch',{},active)
    assert.ok(fresh.expiresAt<=active.expiresAt+450*minute)
  }
  t.mock.timers.tick(20*minute)
  await assert.rejects(call('users',undefined,active),denied(401))
})

test('per-token throttling survives creating a new handler and expires after fifteen minutes',async t=>{
  const {auth,call,reopen}=fixture(t)
  const invite=auth.bootstrap()
  for(let n=0;n<10;n++) await call('enroll',invite)
  await assert.rejects(call('enroll',invite,undefined,reopen()),denied(429))
  t.mock.timers.tick(15*minute)
  assert.ok((await call('enroll',invite)).secret)
})

test('sign out everywhere also invalidates concurrent logins',async t=>{
  const {activate,call}=fixture(t)
  const {session,secret}=await activate()
  t.mock.timers.tick(minute)
  const login=call('login',{email:session.user.email,password,code:generateSync({secret})})
  await call('logout-all',{},session)
  await assert.rejects(login,denied(401))
})

const localOptions={secure:false,localRotation:true}
const freshPassword='New passphrase for a private rotation fixture'
function replacement(secret) {
  return {password:freshPassword,confirm:freshPassword,code:generateSync({secret})}
}
test('private rotation verifies both pairs, cancels sessions and rejects old credentials',async t=>{
  const {auth,db,events,call,activate,reopen}=fixture(t,localOptions)
  const {session,secret,code}=await activate()
  const email=session.user.email
  const win=auth.rotationWindow()
  await assert.rejects(call('rotate',{},session),denied(404))
  await assert.rejects(win.verify({password,code}),denied(401))
  t.mock.timers.tick(minute)
  const fresh=generateSync({secret})
  await assert.rejects(win.verify({password:freshPassword,code:fresh}),denied(401))
  const challenge=await win.verify({password,code:fresh})
  const next=new URL(challenge.uri).searchParams.get('secret')
  assert.ok(next&&next!==secret)
  assert.equal(db.prepare('SELECT count(*) AS n FROM auth_sessions').get().n,1)
  const valid=replacement(next)
  await assert.rejects(win.replace({...valid,confirm:password}),denied(400))
  await assert.rejects(win.replace({...valid,password,confirm:password}),denied(400))
  await assert.rejects(win.replace({...valid,code:'abc'}),denied(400))
  assert.ok((await call('session',undefined,session)).user)
  await win.replace(valid)
  await assert.rejects(win.replace(valid),denied(409))
  assert.equal((await call('session',undefined,session)).user,null)
  assert.equal((await call('session')).setup,false)
  await assert.rejects(call('login',{email,password:freshPassword,code:valid.code}),denied(401))
  t.mock.timers.tick(minute)
  await assert.rejects(call('login',{email,password,code:generateSync({secret})}),denied(401))
  await assert.rejects(call('login',{email,password,code:generateSync({secret:next})}),denied(401))
  const renewed=await call('login',{email,password:freshPassword,code:generateSync({secret:next})},undefined,reopen())
  assert.deepEqual(renewed.user,session.user)
  const stored=JSON.stringify([events,db.prepare('SELECT * FROM auth_accounts').all()])
  for(const value of [next,secret,challenge.uri,freshPassword,password])assert.equal(stored.includes(value),false)
  assert.equal(events.filter(e=>e.action==='auth.rotation-complete').length,1)
})

test('the local window is unavailable for hosted registers and multiple active administrators',async t=>{
  const {auth,activate,call}=fixture(t,{localRotation:true})
  assert.equal(auth.rotationWindow,undefined)
  const {session}=await activate()
  await assert.rejects(call('rotate',{},session),denied(404))
  await assert.rejects(call('login',{rotationTarget:session.user.id}),denied(401))
})

test('cancel, expiration, revocation and a second admin preserve both existing factors',async t=>{
  const {db,auth,activate,call}=fixture(t,localOptions)
  assert.throws(()=>auth.rotationWindow(),denied(409))
  const {session,secret}=await activate()
  const read=()=>db.prepare('SELECT password,otp FROM auth_accounts WHERE id=?').get(session.user.id)
  const original=read()
  for(const reason of ['cancel','expire','logout-all','admin']){
    t.mock.timers.tick(minute)
    const win=auth.rotationWindow()
    const {uri}=await win.verify({password,code:generateSync({secret})})
    if(reason==='cancel')win.cancel()
    if(reason==='expire')t.mock.timers.tick(5*minute)
    if(reason==='logout-all')await call('logout-all',{},session)
    if(reason==='admin'){
      t.mock.timers.tick(minute)
      const signed=await call('login',{email:session.user.email,password,code:generateSync({secret})})
      await activate(await call('invite',{name:'Second administrator',role:'Admin',email:'two@example.test'},signed))
      assert.throws(()=>auth.rotationWindow(),denied(409))
    }
    await assert.rejects(win.replace(replacement(new URL(uri).searchParams.get('secret'))),denied(409))
    assert.deepEqual(read(),original)
  }
})

test('the window sends a QR image only after verification and limits replacement attempts',async t=>{
  const {auth,activate,events}=fixture(t,localOptions)
  const {secret}=await activate()
  t.mock.timers.tick(minute)
  const win=auth.rotationWindow()
  let next
  const protocol=windowProtocol({...win,verify:async body=>{
    const result=await win.verify(body)
    next=new URL(result.uri).searchParams.get('secret')
    return result
  }})
  assert.deepEqual(Object.keys(protocol.hello),['stage','email'])
  const request=body=>protocol.receive(JSON.stringify(body))
  const reply=await request({action:'verify',password,code:generateSync({secret})})
  assert.equal(reply.stage,'replace')
  assert.ok(reply.qr.startsWith('iVBOR'))
  assert.equal(Object.hasOwn(reply,'uri'),false)
  const attempt={action:'replace',...replacement(next)}
  const excluded=new Set([attempt.code,generateSync({secret:next,epoch:Math.floor(Date.now()/1000)-30})])
  const wrong=['000000','111111','222222'].find(code=>!excluded.has(code))
  for(let i=0;i<5;i++){
    const failure=await request({...attempt,code:wrong})
    assert.equal(failure.stage,i===4?'blocked':'replace')
    assert.deepEqual(Object.keys(failure).sort(),['message','stage'])
  }
  await assert.rejects(win.replace(attempt),denied(409))
  assert.equal(events.some(e=>e.action==='auth.rotation-complete'),false)
})
