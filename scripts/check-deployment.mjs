// Read-only checks. Run independently from a time-synchronised operator host
// with BHUMI_ORIGIN set to the real public HTTPS origin before go-live.
import assert from 'node:assert/strict'
import {request} from 'node:https'
const origin=process.env.BHUMI_ORIGIN
assert.ok(origin,'Set BHUMI_ORIGIN to the published HTTPS origin')
const site=new URL(origin)
assert.ok(site.protocol==='https:' && origin===site.origin,'An exact HTTPS origin is required')
const rehearsal=process.argv.includes('--rehearsal')
if(rehearsal)assert.equal(origin,'https://localhost:8443')
else assert.ok(!/^(localhost|127\.|\[::1\])|\.(local|test|invalid)$/.test(site.hostname),'Use the real deployment hostname')
async function get(path,status=200){
  const start=Date.now()
  return new Promise((resolve,reject)=>{
    const req=request(origin+path,{method:'GET',rejectUnauthorized:true,minVersion:'TLSv1.2',signal:AbortSignal.timeout(12000)},res=>{
      const {headers:h}=res
      const expires=Date.parse(res.socket.getPeerCertificate().valid_to)
      const end=Date.now()
      let body=''
      res.setEncoding('utf8')
      res.on('data',chunk=>{
        body+=chunk
        if(body.length>2_000_000)res.destroy(Error('Unexpected response size'))
      })
      res.on('error',reject)
      res.on('end',()=>{
        try{
          assert.equal(res.statusCode,status,'HTTP status for '+path)
          assert.ok(expires>end+(rehearsal?3600000:7*86400000),'TLS certificate expires too soon')
          const server=Date.parse(h.date)
          assert.ok(Math.abs(server-(start+end)/2)<10000,'Check the server and test host clocks before MFA sign-in')
          assert.match(h['strict-transport-security']||'',/max-age=[1-9]\d+/)
          assert.match(h['content-security-policy']||'',/frame-ancestors 'none'/)
          assert.equal(h['x-content-type-options'],'nosniff')
          if(path.startsWith('/api/'))assert.match(h['cache-control']||'',/no-store/)
          resolve(body)
        }catch(error){reject(error)}
      })
    })
    req.on('error',reject)
    req.end()
  })
}
assert.equal(await get('/readyz'),'ready')
assert.equal(await get('/healthz'),'ok')
const page=await get('/')
const links=[...page.matchAll(/(?:href|src)="(\/assets\/[\w.-]+\.(?:css|js))"/g)]
assert.ok(links.length>=2,'Missing production assets')
for(const [,path] of links)assert.ok((await get(path)).length>0)
const session=JSON.parse(await get('/api/auth/session'))
const before=Date.now()
const {serverTime}=JSON.parse(await get('/api/auth/time'))
assert.ok(Number.isFinite(serverTime) && Math.abs(serverTime-(before+Date.now())/2)<10000,'App clock differs from the operator clock')
assert.ok(session.user===null && !session.csrf && !session.localPairing,'Check anonymous sign-in state')
await get('/api/v1/register',401)
await get('/api/auth/users',401)
const support=JSON.parse(await get('/api/v1/support'))
assert.deepEqual(Object.keys(support).sort(),['contact','operator','retention'])
if(!rehearsal){
  assert.equal(session.setup,false,'Finish private administrator activation before exposing the service')
  assert.ok(support.operator&&support.retention&&support.contact,'Missing public operator, retention or contact information')
  for(const [field,key] of [['operator','BHUMI_OPERATOR_NAME'],['retention','BHUMI_RETENTION_NOTICE'],['contact','BHUMI_SUPPORT_EMAIL']]){
    if(process.env[key])assert.equal(support[field],process.env[key].trim(),'Unexpected public '+field)
  }
}
console.log('PASS trusted TLS, headers, clock comparison, app assets and anonymous access controls. Setup pending:',session.setup)
