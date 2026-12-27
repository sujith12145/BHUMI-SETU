import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { randomUUID, randomBytes } from 'node:crypto'
import { generateSync } from 'otplib'
import { createRegisterMiddleware } from './index.mjs'
import { mkdtempSync, readdirSync, unlinkSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('production and local accounts stay separate even with the same key and filename',t=>{
  const dir=mkdtempSync(join(tmpdir(),'bhumi-environment-'))
  t.after(()=>{for(const name of readdirSync(dir))unlinkSync(join(dir,name));rmdirSync(dir)})
  for(const production of [false,true]){
    const options={dbPath:join(dir,String(production)+'.sqlite'),production,origin:'https://staff.example.test',key:randomBytes(32)}
    const original=createRegisterMiddleware(options)
    original.bootstrap()
    original.close()
    assert.throws(()=>createRegisterMiddleware({...options,production:!production,localPairing:true}),/deployment mode mismatch/)
    const reopened=createRegisterMiddleware(options)
    assert.ok(reopened.setupInfo().setupExpiresAt)
    reopened.close()
  }
})

test('real staff sessions enforce jurisdiction, evidence permissions, approvals and audit separation',async t=>{
  const api=createRegisterMiddleware({dbPath:':memory:',key:randomBytes(32)})
  const server=createServer(api)
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  t.after(async()=>{
    await new Promise(resolve=>server.close(resolve))
    api.close()
  })
  const origin='http://127.0.0.1:'+server.address().port
  const raw=(path,staff,body,extra={})=>fetch(origin+'/api/'+path,{
    method:body?'POST':'GET',
    body:body?JSON.stringify(body):undefined,
    headers:{
      ...(body?{origin,'Content-Type':'application/json'}:{}),
      ...(staff?{cookie:staff.cookie,'x-csrf-token':staff.csrf}:{}),
      ...extra,
    },
  })
  async function send(path,staff,body,expected=200,extra) {
    const res=await raw(path,staff,body,extra)
    const data=await res.json()
    assert.equal(res.status,expected,path+' '+(data.error||'unexpected status'))
    assert.match(res.headers.get('Cache-Control'),/no-store/)
    return data
  }
  async function activate({token}) {
    const {secret}=await send('auth/enroll',null,{token})
    const res=await raw('auth/activate',null,{
      token,code:generateSync({secret}),password:'Staff fixture passphrase '+randomUUID(),
    })
    const result=await res.json()
    assert.equal(res.status,200,result.error)
    assert.ok(result.user.id && result.csrf)
    return {...result,cookie:res.headers.get('set-cookie').split(';')[0]}
  }
  const register='v1/register'
  await send(register,null,null,401)
  await send(register,null,null,403,{'x-demo-role':'National'})
  await send('auth/enroll',null,{token:'unused'},403,{origin:'https://invalid.example'})
  const admin=await activate(api.bootstrap())
  await send(register,admin,null,403)
  const local={state:'Gujarat',district:'Anand'}
  const invite=async(name,role,scope)=>activate(await send('auth/invite',admin,{
    name,role,email:name+'@example.test',...scope,
  }))
  const agency=await invite('Applicant','Agency',{...local,agency:'Test agency'})
  const other=await invite('Separate','Collector',{...local,district:'Bharuch'})
  const supervisor=await invite('Supervisor','State',local)
  await send('auth/audit',agency,null,403)
  await send(register,agency,null,403,{'x-demo-role':'Collector'})
  await send(register,agency,null,401,{'x-bhumi-account':other.user.id})
  const bytes=Buffer.from('%PDF-1.4\nFixture plan')
  const file={name:'Site plan.pdf',data:'data:application/pdf;base64,'+bytes.toString('base64')}
  const proposal={
    ...local,name:'Canal extension',agency:'Test agency',sector:'Irrigation',
    purpose:'District agriculture',due:'2098-02-01',parcels:[{
      village:'North',survey:'15/2',area:2.25,families:1,displaced:1,
      familyLinks:[{code:'FAMILY-01',displaced:true,benefits:['Housing']}],
    }],
  }
  const request={requestId:randomUUID(),proposal,file}
  await send(register,agency,request,403,{'x-csrf-token':''})
  for(const outside of [{agency:'Another agency'},{district:'Bharuch'},{state:'Goa'}]){
    await send(register,agency,{...request,proposal:{...proposal,...outside}},403)
  }
  const project=await send(register,agency,request)
  assert.equal(project.history[0].userId,agency.user.id)
  assert.equal(project.documents[0].userId,agency.user.id)
  assert.equal(project.parcels[0].familyLinks[0].code,'FAMILY-01')
  assert.equal((await send(register,agency,request)).id,project.id)
  assert.deepEqual(await send(register,other),[])
  const [summary]=await send(register,supervisor)
  assert.equal(summary.id,project.id)
  assert.equal(summary.parcels[0].familyLinks,undefined)
  assert.deepEqual(summary.documents,[])
  assert.equal(summary.submittedByIndex,undefined)
  const resource=register+'/'+project.id
  const download=resource+'/files/'+project.documents[0].id
  await send(download,other,null,404)
  await send(download,supervisor,null,404)
  const result=await raw(download,agency)
  assert.equal(result.status,200)
  assert.match(result.headers.get('Content-Disposition'),/^attachment/)
  assert.deepEqual(Buffer.from(await result.arrayBuffer()),bytes)
  const approval={action:'approve',requestId:randomUUID(),version:project.version,note:'Checked'}
  await send(resource,other,approval,404)
  await send(resource,agency,approval,403)
  await send(resource,supervisor,approval,403)
  // Changing roles through reprovisioning must preserve separation of duties.
  await send('auth/disable',admin,{id:agency.user.id})
  await send(register,agency,null,401)
  const replacement=await invite('Applicant','Collector',local)
  assert.notEqual(replacement.user.id,agency.user.id)
  await send(resource,replacement,approval,403)
  await send('v1/export',supervisor,{format:'report.csv',count:1})
  const {events}=await send('auth/audit',admin)
  for (const action of ['auth.invite','auth.disable','list','access.denied','export.report.csv']) {
    assert.ok(events.some(e=>e.action===action),action)
  }
  for (const action of ['download','submit']) {
    assert.ok(events.some(e=>e.action===action && e.project===project.id),action)
  }
  assert.equal(JSON.stringify(events).includes('FAMILY-01'),false)
})
