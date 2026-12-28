import { randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { generateSecret, generateURI, verifySync } from 'otplib'
import { states } from './states.mjs'
import { check, RegisterError } from './workflow.mjs'

const derive = promisify(scrypt)
const minute = 60_000
const idle = 30 * minute
const lifetime = 8 * 60 * minute
const invitationLife = 24 * 60 * minute
const token = () => randomBytes(32).toString('base64url')
const roles = ['Admin','National','Auditor','State','Agency','Collector','Surveyor','Finance','Rehabilitation']
const invalid = 'Unable to sign in. Check your details and use a fresh authenticator code.'
const expired = 'This invitation could not be used. Check the latest code, or ask your administrator to issue a new invitation.'
const pairExpired = 'This pairing is no longer available. Start a new pairing in this browser.'
const pairAlphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
const readablePair = () => Array.from(randomBytes(8),b=>pairAlphabet[b & 31]).join('')
const cleanInvitation = raw=>typeof raw==='string'?raw.trim().replace(/[\s\u200B\uFEFF]/gu,''):''
// Mobile authenticators sometimes copy digits in two groups of three.
const cleanCode = raw=>typeof raw==='string'?raw.replace(/\s/gu,''):''
const unauthorized = 'Your session has ended. Sign in again.'
const emailOf = value => typeof value === 'string' ? value.normalize('NFKC').trim().toLowerCase() : ''
const passwordOf = value => typeof value === 'string' ? value.normalize('NFC') : ''
function checkPassword(password,user) {
  const size = [...password].length
  const flat = password.trim().toLowerCase()
  check(size>=15 && size<=128 && !/^(.)\1+$/u.test(flat) && flat.length>0 &&
    ![user.email,user.name.toLowerCase()].includes(flat), 'Choose a unique password with 15 to 128 characters.')
}
function field(value, label, limit) {
  const result = typeof value === 'string' ? value.normalize('NFKC').trim() : ''
  check(result && result.length <= limit && !/[\p{Cc}]/u.test(result), 'Enter a valid ' + label + '.')
  return result
}
function profile(id, body) {
  const role = body.role
  check(roles.includes(role), 'Choose an available role.')
  const email = emailOf(body.email)
  check(email.length <= 254 && /^[^\s@\p{Cc}]+@[^\s@\p{Cc}]+\.[^\s@\p{Cc}]+$/u.test(email), 'Enter a valid email address.')
  const name = field(body.name, 'name', 120)
  const global = ['Admin','National','Auditor'].includes(role)
  const state = global ? '' : field(body.state, 'state or union territory', 100)
  check(global || states.includes(state), 'Choose a state or union territory.')
  const district = global || role === 'State' ? '' : field(body.district, 'district', 100)
  const agency = role === 'Agency' ? field(body.agency, 'requiring agency', 200) : ''
  return { id, name, email, role, state, district, agency }
}

function equal(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false
  const left = Buffer.from(a), right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

// No promise may escape these transactions. Password hashing finishes before
// the transaction, then the account version and unused TOTP step are checked.
function transaction(db, fn) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const value = fn()
    db.exec('COMMIT')
    return value
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function createAuth({db, vault, audit, secure = true, localPairing = false, localRotation = false}) {
  const allowPairing = !secure && localPairing
  db.exec(`
    CREATE TABLE IF NOT EXISTS auth_accounts(
      id TEXT PRIMARY KEY, email_key TEXT UNIQUE, profile TEXT NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('active','pending','disabled')),
      invite TEXT UNIQUE, valid_until INTEGER, otp TEXT, password TEXT,
      generation INTEGER NOT NULL DEFAULT 0, last_step INTEGER NOT NULL DEFAULT -1
    );
    CREATE TABLE IF NOT EXISTS auth_sessions(
      sid TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES auth_accounts(id),
      created INTEGER NOT NULL, expires INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS auth_sessions_account ON auth_sessions(account);
    CREATE INDEX IF NOT EXISTS auth_sessions_expiry ON auth_sessions(expires);
    CREATE TABLE IF NOT EXISTS auth_limits(
      bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, until_time INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS auth_limits_expiry ON auth_limits(until_time);
    CREATE TABLE IF NOT EXISTS auth_directory(
      id TEXT PRIMARY KEY REFERENCES auth_accounts(id), bucket TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS directory_bucket ON auth_directory(bucket);
    CREATE TABLE IF NOT EXISTS auth_pairing(
      code_key TEXT PRIMARY KEY, ticket_key TEXT UNIQUE NOT NULL, expires INTEGER NOT NULL
    );
  `)

  const cookie = secure ? '__Host-bhumi' : 'bhumi'
  const setCookie = (res, value) => res.setHeader('Set-Cookie',
    `${cookie}=${value}; Path=/; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}${value ? '' : '; Max-Age=0'}`)
  const index = (area, value) => vault.index('auth:' + area + ':' + value)
  const userOf = row => {
    const {name,email,role,state,district,agency}=JSON.parse(vault.open(row.profile, 'account:' + row.id))
    return {id:row.id,name,email,role,state,district,agency}
  }
  const setup = () => !db.prepare("SELECT 1 FROM auth_accounts WHERE status!='pending' LIMIT 1").get()
  const byId = id => db.prepare('SELECT * FROM auth_accounts WHERE id=?').get(id)
  const districtKey=u=>index('directory',JSON.stringify(['Surveyor',u.state,u.district.normalize('NFKC').trim().toLowerCase().replace(/\s+/gu,' ')]))
  const indexStaff=user=>db.prepare('INSERT OR REPLACE INTO auth_directory VALUES(?,?)')
    .run(user.id,user.role==='Surveyor'?districtKey(user):index('other',user.id))
  const missing=db.prepare('SELECT id,profile FROM auth_accounts WHERE id NOT IN (SELECT id FROM auth_directory)').all()
  if(missing.length)transaction(db,()=>{for(const row of missing)indexStaff(userOf(row))})
  function surveyors(actor,id){
    check(actor.role==='Collector','Only district collectors can assign survey work.',403)
    const rows=db.prepare("SELECT a.id,a.profile FROM auth_directory d JOIN auth_accounts a ON d.id=a.id WHERE d.bucket=? AND a.status='active'")
      .all(districtKey(actor))
    const staff=rows.map(userOf).filter(u=>u.role==='Surveyor'&&districtKey(u)===districtKey(actor))
      .map(({id,name})=>({id,name})).sort((a,b)=>a.name.localeCompare(b.name))
    if(id===undefined){audit(actor,'survey.roster',{count:staff.length});return staff}
    const selected=staff.find(s=>s.id===id)
    check(selected,'Select an active field surveyor in this district.',403)
    return selected
  }
  const removeSessions = id => db.prepare('DELETE FROM auth_sessions WHERE account=?').run(id)
  function revokeAll(id){
    removeSessions(id)
    // Also reject sign-ins which started before revocation and are still hashing.
    db.prepare('UPDATE auth_accounts SET generation=generation+1 WHERE id=?').run(id)
  }
  const tokenOf = req => {
    const cookies = (req.headers.cookie || '').split(';').map(p => p.trim()).filter(v => v.startsWith(cookie+'='))
    const raw = cookies.length === 1 && cookies[0].slice(cookie.length+1)
    return raw && /^[\w-]{43}$/.test(raw) ? raw : ''
  }
  function getSession(req) {
    const raw = tokenOf(req)
    if (!raw) return null
    const row = db.prepare(`SELECT a.id,a.profile,s.created,s.expires,s.sid
      FROM auth_sessions s JOIN auth_accounts a ON s.account=a.id
      WHERE s.sid=? AND a.status='active' AND s.expires>? AND s.created>?`)
      .get(index('sid', raw), Date.now(), Date.now()-lifetime)
    if (!row) return null
    return {user:userOf(row), csrf:index('csrf', raw), expiresAt:row.expires, setup:false}
  }
  function principal(req) {
    const session = getSession(req)
    check(session, unauthorized, 401)
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      check(equal(session.csrf, req.headers['x-csrf-token']), 'Refresh your session before continuing.', 403)
    }
    return session.user
  }
  function openSession(req, res, user) {
    const raw = token(), now = Date.now()
    const old = tokenOf(req)
    if (old) db.prepare('DELETE FROM auth_sessions WHERE sid=?').run(index('sid',old))
    db.prepare('DELETE FROM auth_sessions WHERE expires<=?').run(now)
    db.prepare('INSERT INTO auth_sessions(sid,account,created,expires) VALUES(?,?,?,?)')
      .run(index('sid',raw),user.id,now,now+idle)
    setCookie(res, raw)
    return {user, csrf:index('csrf', raw), expiresAt:now+idle, setup:false}
  }

  // Reserve a rate-limit slot before any expensive work. The actor key is
  // independent of the remote address and survives application restarts.
  function reserve(req, account) {
    const now = Date.now()
    db.prepare('DELETE FROM auth_limits WHERE until_time<=?').run(now)
    const statement = db.prepare(`INSERT INTO auth_limits VALUES(?,1,?) ON CONFLICT(bucket)
      DO UPDATE SET attempts=attempts+1 RETURNING attempts`)
    const count = (key, max, period) => {
      const { attempts } = statement.get(index('limit', key), now+period)
      if (attempts === max+1) audit(null,'auth.rate-limited',{kind:key.split(':')[0]})
      check(attempts <= max, 'Too many attempts. Wait before trying again.', 429)
    }
    count('source:' + (req.socket?.remoteAddress || 'local'), 120, minute)
    count(account, 10, 15*minute)
  }
  const clearLimit = key => db.prepare('DELETE FROM auth_limits WHERE bucket=?').run(index('limit',key))

  function issue(user, admin, event, approvedKey) {
    const now = Date.now()
    const raw = approvedKey ? undefined : token()
    const expiresAt = now+(approvedKey?15*minute:invitationLife)
    const emailKey = index('email', user.email)
    const owner = db.prepare('SELECT id FROM auth_accounts WHERE email_key=?').get(emailKey)
    check(!owner || owner.id === user.id, 'An active or invited account already uses this email.', 409)
    const secret = generateSecret()
    db.prepare(`INSERT INTO auth_accounts(id,email_key,profile,status,invite,valid_until,otp)
      VALUES(?,?,?,'pending',?,?,?) ON CONFLICT(id) DO UPDATE SET
      email_key=excluded.email_key, profile=excluded.profile, invite=excluded.invite,
      valid_until=excluded.valid_until, otp=excluded.otp, password=NULL, status='pending',
      generation=generation+1, last_step=-1`).run(
      user.id, emailKey, vault.seal(JSON.stringify(user),'account:'+user.id),
      approvedKey ?? index('invite',raw), expiresAt, vault.seal(secret,'otp:'+user.id))
    indexStaff(user)
    removeSessions(user.id)
    clearLimit('login:' + emailKey)
    audit(admin,event,{account:user.id,role:user.role})
    return {token:raw,expiresAt}
  }
  function bootstrap(name='System administrator',email='admin@bhumi.local') {
    return transaction(db,()=>{
      check(setup(),'Initial setup is already complete.',409)
      const first = db.prepare('SELECT id FROM auth_accounts LIMIT 1').get()
      db.exec('DELETE FROM auth_pairing')
      return issue(profile(first?.id ?? randomUUID(), {name,email,role:'Admin'}),null,'auth.bootstrap')
    })
  }

  function setupInfo(){
    if(!setup())return {setup:false}
    const expires=db.prepare("SELECT valid_until FROM auth_accounts WHERE status='pending' AND invite IS NOT NULL LIMIT 1").get()?.valid_until
    return {setup:true,localPairing:allowPairing,setupExpiresAt:expires||null}
  }

  // The short code only identifies a browser to the local operator. The
  // server never accepts it as proof of authority on an HTTP endpoint.
  function beginPair(req) {
    check(allowPairing,'Unknown account action.',404)
    check(setup(),'Setup is complete. Please sign in.',409)
    reserve(req,'pair-request:local')
    const code=readablePair(), ticket=token(), expiresAt=Date.now()+5*minute
    db.prepare('DELETE FROM auth_pairing WHERE expires<=?').run(Date.now())
    db.prepare('INSERT INTO auth_pairing VALUES(?,?,?)')
      .run(index('pair',code),index('invite',ticket),expiresAt)
    audit(null,'auth.pair-request',{})
    return {ticket,code:code.slice(0,4)+'-'+code.slice(4),expiresAt}
  }
  // CLI only. Opening the launcher, refreshing or polling cannot rotate an
  // existing credential. The operator must explicitly approve a waiting tab.
  function approvePair(value,name='System administrator',email='admin@bhumi.local'){
    check(allowPairing,'Local setup is disabled.',403)
    const code=String(value).toUpperCase().replace(/[\s-]/g,'')
    return transaction(db,()=>{
      check(setup(),'An administrator has already activated. Use staff sign-in.',409)
      const pair=db.prepare('SELECT ticket_key FROM auth_pairing WHERE code_key=? AND expires>?')
        .get(index('pair',code),Date.now())
      check(pair,'No pending browser matches that code. Check the eight characters and try again.',400)
      const row=db.prepare('SELECT id,profile FROM auth_accounts LIMIT 1').get()
      const user=row?userOf(row):profile(randomUUID(),{name,email,role:'Admin'})
      check(user.role==='Admin','The initial administrator is unavailable.',409)
      db.exec('DELETE FROM auth_pairing')
      const {expiresAt}=issue(user,null,'auth.pair-approved',pair.ticket_key)
      return {expiresAt}
    })
  }
  function pairStatus(req,body) {
    check(allowPairing,'Unknown account action.',404)
    check(setup(),'Setup is complete. Please sign in.',409)
    const ticket=body.ticket
    check(typeof ticket==='string'&&/^[\w-]{43}$/.test(ticket),pairExpired,410)
    const key=index('invite',ticket)
    if(db.prepare('SELECT 1 FROM auth_pairing WHERE ticket_key=? AND expires>?').get(key,Date.now()))return {approved:false}
    if(db.prepare("SELECT 1 FROM auth_accounts WHERE invite=? AND status='pending' AND valid_until>?").get(key,Date.now()))return {approved:true}
    reserve(req,'pair-miss:local')
    throw new RegisterError(410,pairExpired)
  }

  let hashing = 0
  async function passwordHash(value, salt) {
    check(hashing < 4,'Sign-in is busy. Please try again shortly.',429)
    hashing++
    try {
      // OWASP scrypt profile, 32 MiB per operation. Bound concurrent work too.
      const bytes = await derive(value, salt, 32, {N:32768,r:8,p:3,maxmem:64*1024*1024})
      return bytes.toString('base64')
    } finally { hashing-- }
  }

  async function signIn(req,res,route,body,rotationTarget) {
    const login = route==='login'
    const lookup = login ? index('email', emailOf(body.email)) :
      index('invite',cleanInvitation(body.token))
    const bucket = (login?'login:':'invite:')+lookup
    reserve(req,bucket)
    const row = login
      ? db.prepare("SELECT * FROM auth_accounts WHERE email_key=? AND status='active'").get(lookup)
      : db.prepare("SELECT * FROM auth_accounts WHERE invite=? AND status='pending' AND valid_until>?").get(lookup,Date.now())
    if (!login) {
      if (!row) audit(null,'auth.invalid-invite',{})
      if(!row && !secure && setup()){
        const info=setupInfo()
        const hint=info.localPairing?'Choose “Pair this browser” to continue without a long setup code.':'Ask the server operator to issue a replacement setup code.'
        const reason=!info.setupExpiresAt?'No administrator code has been issued.':
          info.setupExpiresAt<=Date.now()?'The administrator setup code expired.':
            'That code does not match the latest administrator setup code.'
        throw new RegisterError(401,reason+' '+hint)
      }
      check(row, expired, 401)
      if (route==='enroll') {
        const {email} = userOf(row)
        const secret = vault.open(row.otp,'otp:'+row.id)
        // A replacement setup has a new secret. Use a visible label to tell
        // the new entry apart from stale accounts on the same phone.
        const label = row.generation ? email+' ('+(row.generation+1)+')' : email
        audit(null,'auth.enroll',{account:row.id})
        return {email,secret,label,uri:generateURI({issuer:'BhumiSetu',label,secret}),
          serverTime:Date.now(),expiresAt:row.valid_until}
      }
    }
    const password = passwordOf(body.password)
    if (!login) checkPassword(password,userOf(row))
    check(password.length<=256, invalid,401)
    const stored = login && row ? JSON.parse(vault.open(row.password,'password:'+row.id)) : null
    const salt = stored?.salt ?? randomBytes(16).toString('base64')
    const hash = await passwordHash(password,salt)
    let verification
    const code = cleanCode(body.code)
    if (row && (!login || equal(hash,stored.hash)) && /^\d{6}$/.test(code)) {
      // Only the current and immediately preceding 30-second steps qualify.
      // Device timestamps are never trusted for authentication.
      verification = verifySync({secret:vault.open(row.otp,'otp:'+row.id),token:code,epochTolerance:[30,0]})
    }
    if (!verification?.valid || verification.timeStep<=row.last_step) {
      audit(null,login?'auth.login-failed':'auth.activation-failed',{account:row?.id})
      throw new RegisterError(401,login?invalid:
        'That code did not match. Check the BhumiSetu entry for this QR code, turn on automatic date and time on your phone and try the next six digits.')
    }
    return transaction(db,()=>{
      const latest = byId(row.id)
      check(latest?.generation===row.generation && latest.status===row.status &&
        latest.last_step<verification.timeStep && (login || latest.valid_until>Date.now()),login?invalid:expired,401)
      if(rotationTarget) {
        check(!secure && localRotation && login && row.id===rotationTarget && soleAdmin().id===row.id,invalid,403)
        db.prepare('UPDATE auth_accounts SET last_step=? WHERE id=?').run(verification.timeStep,row.id)
        clearLimit(bucket)
        audit(userOf(latest),'auth.rotation-start',{})
        return {generation:row.generation,step:verification.timeStep}
      }
      const credentials = login ? row.password : vault.seal(JSON.stringify({salt,hash}),'password:'+row.id)
      db.prepare(`UPDATE auth_accounts SET password=?, last_step=?, status='active',
        invite=NULL, valid_until=NULL WHERE id=?`).run(credentials,verification.timeStep,row.id)
      clearLimit(bucket)
      const user = userOf(latest)
      if(!login&&user.role==='Admin')db.exec('DELETE FROM auth_pairing')
      audit(user,login?'auth.login':'auth.activate',{})
      return openSession(req,res,user)
    })
  }

  // Private Windows process only. No HTTP route, session cookie, recovery
  // token or invitation is created. The current two factors are mandatory.
  function soleAdmin(){
    const admins=db.prepare("SELECT id,profile FROM auth_accounts WHERE status='active'").all()
      .map(userOf).filter(u=>u.role==='Admin')
    check(admins.length===1,'This tool requires exactly one active local administrator. Otherwise ask another verified administrator to reset access.',409)
    return admins[0]
  }
  function rotationWindow(){
    check(localRotation && !secure,'Local rotation is unavailable.',403)
    const user=soleAdmin()
    let pending, closed=false, busy=false
    function cancel(){pending=undefined;closed=true}
    function current(challenge){
      const row=byId(user.id)
      check(!closed && pending===challenge && challenge && challenge.expiresAt>Date.now() &&
        row?.status==='active' && row.generation===challenge.generation && row.last_step===challenge.step &&
        soleAdmin().id===user.id,'This request expired or the account changed. Reopen the window and verify again.',409)
      return row
    }
    async function verify({password,code}){
      check(!closed&&!pending&&!busy,'Start a new rotation.',409)
      busy=true
      try{
        const proof=await signIn({},null,'login',{email:user.email,password,code},user.id)
        check(!closed,'Rotation cancelled.',409)
        const secret=generateSecret()
        const label=user.email+' (new '+randomBytes(3).toString('hex')+')'
        const expiresAt=Date.now()+5*minute
        pending={...proof,expiresAt,secret,attempts:0}
        return {uri:generateURI({issuer:'BhumiSetu',label,secret}),label,expiresAt}
      }finally{busy=false}
    }
    async function replace({password,confirm,code}){
      check(!busy,'A request is already in progress.',409)
      const challenge=pending
      const row=current(challenge)
      const next=passwordOf(password)
      checkPassword(next,user)
      check(next===passwordOf(confirm),'The new passwords do not match.')
      const token=cleanCode(code)
      check(/^\d{6}$/.test(token),'Enter the six digits from the new entry.')
      busy=true
      try{
        const stored=JSON.parse(vault.open(row.password,'password:'+user.id))
        check(!equal(await passwordHash(next,stored.salt),stored.hash),'Use a password different from your current one.')
        const salt=randomBytes(16).toString('base64')
        const hash=await passwordHash(next,salt)
        transaction(db,()=>{
          const latest=current(challenge)
          const proof=verifySync({secret:challenge.secret,token,epochTolerance:[30,0]})
          if(!proof?.valid){
            challenge.attempts++
            if(challenge.attempts>=5)cancel()
            throw new RegisterError(closed?429:400,closed?'Too many incorrect codes. Reopen the window.':'Check the new authenticator entry and try a fresh code.')
          }
          const otp=vault.seal(challenge.secret,'otp:'+user.id)
          const credential=vault.seal(JSON.stringify({salt,hash}),'password:'+user.id)
          db.prepare('UPDATE auth_accounts SET otp=?,password=?,last_step=?,invite=NULL,valid_until=NULL WHERE id=?')
            .run(otp,credential,proof.timeStep,user.id)
          revokeAll(user.id)
          clearLimit('login:'+latest.email_key)
          audit(user,'auth.rotation-complete',{})
        })
        cancel()
      }finally{busy=false}
    }
    return {email:user.email,verify,replace,cancel}
  }

  async function handle(req,res,path,body) {
    const route = path.slice('/api/auth/'.length)
    if (req.method==='GET' && route==='time') return {serverTime:Date.now()}
    if (req.method==='GET' && route==='session') {
      return getSession(req) ?? {user:null,csrf:'',expiresAt:0,...(secure?{setup:setup(),localPairing:false}:setupInfo())}
    }
    if(req.method==='POST'&&route==='pair-request')return beginPair(req)
    if(req.method==='POST'&&route==='pair-status')return pairStatus(req,body)
    if(req.method==='POST'&&route==='pair-cancel'&&allowPairing){
      check(typeof body.ticket==='string' && body.ticket.length===43,pairExpired,410)
      db.prepare('DELETE FROM auth_pairing WHERE ticket_key=?').run(index('invite',body.ticket))
      return {ok:true}
    }
    if (req.method==='POST' && ['login','enroll','activate'].includes(route)) {
      return signIn(req,res,route,body)
    }
    const actor = principal(req)
    if (req.method==='POST' && route==='touch') {
      const sid = index('sid',tokenOf(req))
      db.prepare('UPDATE auth_sessions SET expires=min(created+?,?) WHERE sid=? AND expires>?')
        .run(lifetime,Date.now()+idle,sid,Date.now())
      const session = getSession(req)
      check(session,unauthorized,401)
      return session
    }
    if (req.method==='POST' && ['logout','logout-all'].includes(route)) {
      transaction(db,()=>{
        if (route==='logout-all') revokeAll(actor.id)
        else db.prepare('DELETE FROM auth_sessions WHERE sid=?').run(index('sid',tokenOf(req)))
        audit(actor,'auth.'+route,{})
      })
      setCookie(res,'')
      return {ok:true}
    }
    check(actor.role==='Admin','An administrator account is required.',403)
    if (req.method==='GET' && route==='users') {
      const users = db.prepare('SELECT id,profile,status,valid_until FROM auth_accounts ORDER BY rowid DESC').all()
        .map(row=>({...userOf(row),status:row.status,inviteExpiresAt:row.valid_until}))
      audit(actor,'auth.users',{count:users.length})
      return {users}
    }
    check(req.method==='POST' && ['invite','reset','disable','revoke'].includes(route),'Unknown account action.',404)
    return transaction(db,()=>{
      if (route==='invite') return issue(profile(randomUUID(),body),actor,'auth.invite')
      check(typeof body.id==='string' && body.id!==actor.id,'You cannot manage your own account here.',403)
      const row = byId(body.id)
      check(row && row.status!=='disabled','Account is unavailable.',404)
      if (route==='reset') return issue(userOf(row),actor,'auth.reset')
      if (route==='disable') {
        removeSessions(row.id)
        db.prepare(`UPDATE auth_accounts SET status='disabled', email_key=NULL, invite=NULL,
          valid_until=NULL, otp=NULL, password=NULL, generation=generation+1 WHERE id=?`).run(row.id)
      } else {
        revokeAll(row.id)
      }
      audit(actor,'auth.'+route,{account:row.id})
      return {ok:true}
    })
  }
  return {handle,principal,bootstrap,setupInfo,approvePair,surveyors,
    ...(!secure&&localRotation?{rotationWindow}:{})}
}
