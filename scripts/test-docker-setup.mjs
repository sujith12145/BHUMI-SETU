import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {generateSync} from 'otplib'
import {createAuth} from '../backend/register/auth.mjs'
import {createVault} from '../backend/register/vault.mjs'
import {dockerProtocol} from '../backend/setup-docker.mjs'

function fixture(t){
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  const audit=[]
  const auth=createAuth({db,vault:createVault(randomBytes(32)),secure:true,audit:(_,action)=>audit.push(action)})
  const issue=()=>auth.bootstrap().token
  let generated
  async function api(route,body,session){
    const req={method:body?'POST':'GET',headers:{cookie:session?.cookie,'x-csrf-token':session?.csrf}}
    let cookie
    try{
      const data=await auth.handle(req,{setHeader:(_,header)=>{cookie=header.split(';')[0]}},'/api/auth/'+route,body)
      if(route==='enroll')generated=data.secret
      return {data,status:200,cookie}
    }catch(error){return {status:error.status,data:{}}}
  }
  const entries=()=>({action:'replace',password:'Synthetic private fixture password',confirm:'Synthetic private fixture password',code:generateSync({secret:generated})})
  return {db,audit,api,issue,entries}
}
test('Docker setup uses explicit consent, activates once and ends its session',async t=>{
  const {db,audit,api,issue,entries}=fixture(t)
  const form=await dockerProtocol(api,issue)
  assert.equal(form.hello.stage,'start')
  assert.deepEqual(audit,[])
  const scan=await form.receive(JSON.stringify({action:'start'}))
  assert.equal(scan.stage,'replace')
  assert.equal(scan.qr.startsWith('iVBOR'),true)
  assert.match(scan.label,/Docker/)
  assert.deepEqual(Object.keys(scan).sort(),['expiresAt','label','qr','stage'])
  assert.equal((await form.receive(JSON.stringify({...entries(),confirm:''}))).stage,'replace')
  assert.equal((await form.receive(JSON.stringify(entries()))).stage,'done')
  assert.equal(db.prepare('select count(*) as n from auth_sessions').get().n,0)
  assert.equal((await dockerProtocol(api,issue)).hello.stage,'blocked')
  assert.deepEqual(audit,['auth.bootstrap','auth.enroll','auth.activate','auth.logout'])
})
test('closing or expiring a Docker setup leaves no active account',async t=>{
  t.mock.timers.enable({apis:['Date'],now:Date.now()})
  const {api,issue,entries}=fixture(t)
  for(const mode of ['close','expire']){
    const form=await dockerProtocol(api,issue)
    await form.receive('{"action":"start"}')
    if(mode==='close')form.cancel()
    else t.mock.timers.tick(15*60000)
    assert.equal((await form.receive(JSON.stringify(entries()))).stage,'blocked')
    assert.equal((await api('session')).data.setup,true)
  }
})
