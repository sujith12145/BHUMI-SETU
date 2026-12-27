// Operator integration test. Isolated from any configured installation.
import {createRegisterMiddleware} from '../backend/register/index.mjs'
import {randomBytes} from 'node:crypto'
import {createServer} from 'node:http'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync,writeFileSync,readdirSync,unlinkSync,rmdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'

assert.ok(process.stdin.isTTY,'Run from a private interactive terminal')
const folder=mkdtempSync(join(tmpdir(),'bhumi-operator-fixture-'))
const dbPath=join(folder,'local.sqlite')
const keyPath=join(folder,'fixture.key')
const key=randomBytes(32)
writeFileSync(keyPath,key.toString('base64'),{mode:0o600})
const api=createRegisterMiddleware({dbPath,key,localPairing:true})
const server=createServer(api)
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const port=String(server.address().port),origin='http://127.0.0.1:'+port
  async function post(path,body){
    const response=await fetch(origin+'/api/auth/'+path,{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(body)})
    assert.equal(response.status,200)
    return response.json()
  }
  api.bootstrap('Test operator','test@example.invalid')
  const pair=await post('pair-request',{})
  console.log('Temporary test only. Enter the following fictional browser code in this terminal:',pair.code)
  const runner=spawn(process.execPath,['backend/server.mjs','--interactive'],{stdio:'inherit',
    env:{...process.env,BHUMI_DB_PATH:dbPath,BHUMI_KEY_FILE:keyPath,BHUMI_PORT:port,
      BHUMI_ALERT_URL:'',BHUMI_TRUST_FILE:'',NODE_ENV:'test'}})
  const [status]=await once(runner,'exit')
  assert.equal(status,0)
  assert.equal((await post('pair-status',{ticket:pair.ticket})).approved,true)
  assert.equal((await post('enroll',{token:pair.ticket})).email,'test@example.invalid')
  console.log('PASS terminal approval on a running, isolated server')
}finally{
  server.close()
  server.closeAllConnections()
  api.close()
  for(const file of readdirSync(folder))unlinkSync(join(folder,file))
  rmdirSync(folder)
}
