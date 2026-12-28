import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmdirSync, unlinkSync, writeFileSync } from 'node:fs'
import { request } from 'node:https'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { generateSync } from 'otplib'
import { createRegisterMiddleware } from './index.mjs'

const serverPath = fileURLToPath(new URL('../server.mjs', import.meta.url))
const host = '127.0.0.1'

// Use the real server with a private working directory, a tiny static site
// and no inherited production configuration, gateway credentials or data.
async function fixture(t) {
  const cwd = mkdtempSync(join(tmpdir(), 'bhumi-https-'))
  const dist = join(cwd, 'dist')
  const assets = join(dist, 'assets')
  mkdirSync(assets, {recursive:true})
  let server
  t.after(async () => {
    if (server && server.exitCode === null && !server.signalCode) {
      const stopped = once(server, 'close')
      server.kill()
      await stopped
    }
    for (const dir of [assets, dist, cwd]) {
      for (const file of readdirSync(dir)) unlinkSync(join(dir, file))
      rmdirSync(dir)
    }
  })
  writeFileSync(join(dist, 'index.html'), '<title>BhumiSetu TLS fixture</title>')
  writeFileSync(join(assets, 'fixture.js'), '/* built asset */')
  writeFileSync(join(dist, 'private.txt'), 'excluded')
  const probe = createServer().listen(0, host)
  await once(probe, 'listening')
  const port = probe.address().port
  await new Promise(resolve => probe.close(resolve))
  const origin = 'https://' + host + ':' + port
  const dbPath = join(cwd, 'register.sqlite')
  const keyFile = join(cwd, 'master.key')
  const invalidKey = join(cwd,'malformed.key')
  writeFileSync(invalidKey,'invalid fixture key')
  const key = randomBytes(32)
  writeFileSync(keyFile, key.toString('base64'), {mode:0o600})
  const env = {
    PATH: process.env.PATH, SystemRoot:process.env.SystemRoot,
    BHUMI_DB_PATH:dbPath, BHUMI_KEY_FILE:keyFile,
    BHUMI_ORIGIN:origin, BHUMI_PORT:String(port), BHUMI_BIND:host,
    BHUMI_CERT_FILE:join(cwd,'localhost.crt'), BHUMI_TLS_KEY_FILE:join(cwd,'localhost.key'),
  }
  function fails(overrides, pattern) {
    const result = spawnSync(process.execPath, [serverPath,'--production'], {
      cwd, env:{...env,...overrides}, windowsHide:true, timeout:15000, encoding:'utf8',
    })
    assert.ifError(result.error)
    assert.notEqual(result.status, 0)
    assert.ok(pattern.test(result.stderr), 'Startup did not report ' + pattern)
    assert.ok(!result.stdout.includes('listening'))
  }
  async function start() {
    // A minimal fixture config avoids depending on system-wide OpenSSL settings.
    const config = join(cwd,'openssl.cnf')
    writeFileSync(config,'[req]\ndistinguished_name = dn\n[dn]\nCN = localhost\n')
    const openssl = spawnSync('openssl', [
      'req','-config',config,'-x509','-newkey','ec','-pkeyopt','ec_paramgen_curve:prime256v1','-nodes',
      '-subj','/CN=localhost','-addext','subjectAltName=IP:'+host,'-days','1',
      '-keyout',env.BHUMI_TLS_KEY_FILE,'-out',env.BHUMI_CERT_FILE,
    ], {cwd, windowsHide:true, timeout:15000})
    if (openssl.error?.code === 'ENOENT') {
      t.skip('OpenSSL is required to create the temporary HTTPS test certificate.')
      return
    }
    assert.ifError(openssl.error)
    assert.equal(openssl.status, 0, 'Failed to generate a test-only certificate using OpenSSL')
    const ca = readFileSync(env.BHUMI_CERT_FILE)
    const app = createRegisterMiddleware({production:true, dbPath, key, origin})
    let token
    try { token = app.bootstrap().token } finally { app.close() }
    server = spawn(process.execPath, [serverPath, '--production'], {
      cwd, env, windowsHide:true, stdio:['ignore','pipe','ignore'],
    })
    await new Promise((resolve,reject) => {
      const timer = setTimeout(()=>reject(Error('Timed out starting HTTPS server')),15000)
      const fail = () => { clearTimeout(timer); reject(Error('HTTPS service exited before startup')) }
      server.once('error', fail)
      server.once('exit', fail)
      server.stdout.on('data', chunk => {
        if (!chunk.toString().includes('listening')) return
        clearTimeout(timer)
        server.off('exit',fail)
        resolve()
      })
    })
    // Trust this certificate only for this test, keeping hostname validation on.
    const send = (path, body, headers={}) => new Promise((resolve,reject) => {
      const req = request({
        hostname:host, port, path, agent:false, ca, rejectUnauthorized:true,
        method:body?'POST':'GET',
        headers:{...(body ? {'Content-Type':'application/json', origin} : {}), ...headers},
      }, res => {
        const protocol = res.socket.getProtocol()
        let text = ''
        res.setEncoding('utf8')
        res.on('data', chunk => { text += chunk })
        res.on('error', reject)
        res.on('end', () => resolve({status:res.statusCode, headers:res.headers, text, protocol}))
      })
      req.on('error',reject)
      req.setTimeout(10000,()=>req.destroy(Error('Fixture request timed out')))
      req.end(body ? JSON.stringify(body) : undefined)
    })
    return {send, token}
  }
  return {origin, fails, start, invalidKey}
}

test('hosted service requires public information, an approved scanner configuration and a named administrator', async t => {
  const {fails} = await fixture(t)
  const site={BHUMI_ORIGIN:'https://land.example.test'}
  fails(site,/BHUMI_SUPPORT_EMAIL/)
  Object.assign(site,{BHUMI_OPERATOR_NAME:'Pilot office',BHUMI_SUPPORT_EMAIL:'support@example.test',BHUMI_RETENTION_NOTICE:'Approved schedule available from the office.'})
  fails({...site,BHUMI_RETENTION_NOTICE:'x'.repeat(501)},/BHUMI_RETENTION_NOTICE/)
  fails(site,/BHUMI_CLAMD_SOCKET/)
  site.BHUMI_CLAMD_SOCKET='/run/clamav/clamd.sock'
  fails({...site,BHUMI_ADMIN_NAME:'Operator',BHUMI_ADMIN_EMAIL:'admin@BHUMI.LOCAL'},/first administrator/)
  fails({...site,BHUMI_ADMIN_NAME:'Operator',BHUMI_ADMIN_EMAIL:'operator@example.test',BHUMI_CLAMD_SOCKET:'relative'},/absolute ClamAV/)
})

test('production refuses missing storage, keys, HTTPS origin and TLS configuration', async t => {
  const {fails, origin, invalidKey} = await fixture(t)
  fails({BHUMI_DB_PATH:''}, /BHUMI_DB_PATH/)
  fails({BHUMI_KEY_FILE:''}, /BHUMI_KEY_FILE/)
  fails({BHUMI_KEY_FILE:invalidKey}, /BHUMI_KEY_FILE/)
  fails({BHUMI_ORIGIN:origin.replace('https:', 'http:')}, /HTTPS origin/)
  fails({BHUMI_ORIGIN:origin+'/extra'}, /HTTPS origin/)
  fails({BHUMI_CERT_FILE:'',BHUMI_TLS_KEY_FILE:''}, /TLS certificate/)
})

test('production HTTPS serves only public assets and enforces origin, MFA and secure cookies', async t => {
  const {start,origin} = await fixture(t)
  const service = await start()
  if (!service) return
  const {send,token} = service
  const page = await send('/')
  assert.equal(page.status,200)
  assert.match(page.text,/BhumiSetu TLS fixture/)
  assert.match(page.protocol,/^TLSv1\.[23]$/)
  assert.match(page.headers['strict-transport-security'],/max-age=31536000/)
  assert.match(page.headers['content-security-policy'],/frame-ancestors 'none'/)
  assert.equal(page.headers['x-content-type-options'],'nosniff')
  assert.equal(page.headers['referrer-policy'],'no-referrer')
  assert.equal(page.headers['x-frame-options'],'DENY')
  const asset = await send('/assets/fixture.js')
  assert.equal(asset.status,200)
  assert.match(asset.headers['cache-control'],/immutable/)
  for (const path of ['/private.txt','/backend/server.mjs','/master.key','/register.sqlite','/localhost.key']) {
    assert.equal((await send(path)).status,404,path)
  }
  assert.equal((await send('/healthz')).status,200)
  const support=await send('/api/v1/support')
  assert.match(support.headers['cache-control'],/no-store/)
  assert.match(support.headers['content-security-policy'],/default-src 'none'/)
  assert.equal(support.headers['cross-origin-resource-policy'],'same-origin')
  const anonymous=JSON.parse((await send('/api/auth/session')).text)
  assert.equal(anonymous.setup,true)
  assert.equal(anonymous.setupExpiresAt,undefined)
  assert.deepEqual(JSON.parse(support.text),{contact:'',operator:'',retention:''})
  assert.equal((await send('/',null,{host:host+':1'})).status,403)
  assert.equal((await send('/api/auth/session',null,{origin:origin+'/invalid'})).status,403)
  assert.equal((await send('/api/auth/enroll',{token},{origin:''})).status,403)
  assert.equal((await send('/api/auth/enroll',{token},{origin:'https://other.invalid'})).status,403)
  assert.equal((await send('/api/auth/enroll',{token},{'sec-fetch-site':'cross-site'})).status,403)
  const pairing = await send('/api/auth/pair-request',{})
  assert.ok([401,403,404].includes(pairing.status), 'Local pairing must stay disabled in production')
  const enrolled = await send('/api/auth/enroll',{token})
  assert.equal(enrolled.status,200)
  assert.match(enrolled.headers['cache-control'],/no-store/)
  const {secret} = JSON.parse(enrolled.text)
  const password = 'Local test account '+randomUUID()
  assert.equal((await send('/api/auth/activate',{token,password})).status,401)
  const activation = await send('/api/auth/activate',{token,password,code:generateSync({secret})})
  assert.equal(activation.status,200)
  const issued = activation.headers['set-cookie']?.[0]
  assert.ok(issued?.startsWith('__Host-bhumi='))
  for (const flag of ['Path=/','Secure','HttpOnly','SameSite=Strict']) {
    assert.ok(issued.split('; ').includes(flag), 'Missing cookie attribute ' + flag)
  }
  assert.ok(!issued.toLowerCase().includes('domain='))
  const cookie = issued.split(';')[0]
  const session = await send('/api/auth/session',null,{cookie})
  assert.equal(JSON.parse(session.text).user?.role,'Admin')
  assert.equal((await send('/api/auth/logout',{},{cookie})).status,403)
  const csrf = JSON.parse(session.text).csrf
  assert.equal((await send('/api/auth/logout',{},{cookie,'x-csrf-token':csrf})).status,200)
  assert.equal((await send('/api/auth/users',null,{cookie})).status,401)
  const readiness = await send('/readyz')
  assert.equal(readiness.status,200)
  assert.match(readiness.headers['cache-control'],/no-store/)
})
