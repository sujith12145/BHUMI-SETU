// Synthetic responses only. No credentials, DNS queries, network or deployment required.
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {EventEmitter} from 'node:events'
import https from 'node:https'
import {syncBuiltinESMExports} from 'node:module'
import {Readable} from 'node:stream'
import test from 'node:test'
import {checkServerIdentity,rootCertificates} from 'node:tls'
import {fileURLToPath} from 'node:url'
import {checkDeployment,isDeploymentOrigin} from './check-deployment.mjs'

const hosted={
  BHUMI_ORIGIN:'https://portal.synthetic.in',
  BHUMI_OPERATOR_NAME:'Synthetic office',
  BHUMI_RETENTION_NOTICE:'Approved synthetic retention schedule',
  BHUMI_SUPPORT_EMAIL:'desk@synthetic.in',
}
const local={BHUMI_ORIGIN:'https://localhost:8443',NODE_EXTRA_CA_CERTS:'/fixture.pem'}
const rehearsal=['--rehearsal']

function fixture(t){
  const session={user:null,csrf:'',expiresAt:0,localPairing:false,setup:false}
  const support={operator:hosted.BHUMI_OPERATOR_NAME,retention:hosted.BHUMI_RETENTION_NOTICE,contact:hosted.BHUMI_SUPPORT_EMAIL}
  const state={session,support,requests:[],change:()=>{}}
  const fake=t.mock.method(https,'request',(url,options,reply)=>{
    state.requests.push(options)
    const {pathname}=new URL(url)
    const bodies={
      '/readyz':'ready','/healthz':'ok',
      '/':'<link href="/assets/site.css"><script src="/assets/site.js"></script>',
      '/assets/site.css':'body {}','/assets/site.js':'void 0',
      '/api/auth/session':JSON.stringify(session),'/api/auth/time':JSON.stringify({serverTime:Date.now()}),
      '/api/v1/support':JSON.stringify(support),
    }
    const response=Readable.from([bodies[pathname]??'{}'])
    response.statusCode=Object.hasOwn(bodies,pathname)?200:401
    response.complete=true
    response.socket={authorized:true,getPeerCertificate:()=>({valid_to:new Date(Date.now()+30*86400000).toUTCString()})}
    response.headers={date:new Date().toUTCString(),'cache-control':'private, no-store',
      'x-content-type-options':'nosniff','strict-transport-security':'max-age=31536000',
      'content-security-policy':"default-src 'none'; frame-ancestors 'none'; sandbox"}
    state.change(pathname,response)
    const request=new EventEmitter()
    request.end=()=>reply(response)
    return request
  })
  syncBuiltinESMExports()
  t.after(()=>{fake.mock.restore();syncBuiltinESMExports()})
  return state
}

test('public check requires approval settings and isolated trust before any request',async t=>{
  const {requests}=fixture(t)
  for(const origin of [undefined,'https://localhost','https://localhost.','https://local.test','https://foo.invalid',
    'https://portal.example.org','https://[::1]','https://127.0.0.1','http://site.synthetic.in',
    hosted.BHUMI_ORIGIN+'/','https://user@portal.synthetic.in','https://single-label']){
    assert.equal(isDeploymentOrigin(origin),false)
    await assert.rejects(checkDeployment({...hosted,BHUMI_ORIGIN:origin},[]),/BHUMI_ORIGIN/)
  }
  for(const key of Object.keys(hosted))await assert.rejects(checkDeployment({...hosted,[key]:''},[]))
  for(const [key,value] of Object.entries({NODE_EXTRA_CA_CERTS:'fixture',NODE_TLS_REJECT_UNAUTHORIZED:'0',
    SSL_CERT_DIR:'fixture',SSL_CERT_FILE:'fixture',NODE_USE_SYSTEM_CA:'1',NODE_OPTIONS:'--use-openssl-ca'})){
    await assert.rejects(checkDeployment({...hosted,[key]:value},[]))
  }
  await assert.rejects(checkDeployment({...hosted,BHUMI_SUPPORT_EMAIL:'support@example.test'},[]))
  await assert.rejects(checkDeployment(hosted,rehearsal))
  await assert.rejects(checkDeployment(hosted,['--unknown']))
  assert.equal(requests.length,0)
})

test('public and private modes use verified TLS, and only public checks require completed setup',async t=>{
  const {session,requests}=fixture(t)
  assert.deepEqual(await checkDeployment(hosted,[]),{rehearsal:false,setup:false})
  assert.equal(requests.length,10)
  for(const options of requests){
    assert.equal(options.ca,rootCertificates)
    assert.equal(options.agent,false)
    assert.equal(options.checkServerIdentity,checkServerIdentity)
    assert.equal(options.rejectUnauthorized,true)
    assert.equal(options.minVersion,'TLSv1.2')
  }
  session.setup=true
  await assert.rejects(checkDeployment(hosted,[]),/administrator activation/)
  requests.length=0
  assert.deepEqual(await checkDeployment(local,rehearsal),{rehearsal:true,setup:true})
  assert.ok(requests.every(opts=>!opts.ca&&opts.rejectUnauthorized&&opts.checkServerIdentity===checkServerIdentity))
  session.setup=false
  assert.deepEqual(await checkDeployment(local,rehearsal),{rehearsal:true,setup:false})
})

test('invalid chain, certificate expiry, disclosure, missing headers and access errors block acceptance',async t=>{
  const state=fixture(t)
  for(const change of [
    (_,res)=>{res.socket.authorized=false},
    (_,res)=>{res.socket.getPeerCertificate=()=>({valid_to:new Date(Date.now()+86400000).toUTCString()})},
    (_,res)=>{res.headers['strict-transport-security']='max-age=0'},
    (_,res)=>{res.headers['cache-control']='public'},
    (_,res)=>{res.headers['content-security-policy']="frame-ancestors 'self'"},
    (path,res)=>{if(path==='/api/auth/users')res.statusCode=200},
  ]){
    state.change=change
    await assert.rejects(checkDeployment(hosted,[]))
  }
  state.change=()=>{}
  state.support.operator='Synthetic mismatch'
  await assert.rejects(checkDeployment(hosted,[]),error=>/approved values/.test(error.message)&&!error.message.includes(state.support.operator))
  state.support.unexpected='Synthetic field'
  await assert.rejects(checkDeployment(hosted,[]),/Unexpected public support/)
  state.session.localPairing=true
  await assert.rejects(checkDeployment(hosted,[]),/anonymous sign-in state/)
})

test('CLI failures do not print input or stack traces',()=>{
  const script=fileURLToPath(new URL('./check-deployment.mjs',import.meta.url))
  const sentinel='unpublishable-synthetic-value'
  const result=spawnSync(process.execPath,[script],{encoding:'utf8',windowsHide:true,
    env:{SystemRoot:process.env.SystemRoot,PATH:process.env.PATH,BHUMI_ORIGIN:'https://'+sentinel+'@localhost'}})
  assert.equal(result.status,1)
  assert.match(result.stderr,/BHUMI_ORIGIN/)
  assert.ok(!result.stderr.includes(sentinel)&&!result.stderr.includes('Error:')&&!result.stdout)
})
