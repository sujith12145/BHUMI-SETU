// Runs inside the disposable Compose project only. No test endpoint or
// bootstrap credential is included in the deployable image.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {copyFileSync,readFileSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {createRegisterMiddleware} from './backend/register/index.mjs'
import {runRoles} from './test-nine-roles.mjs'

const {BHUMI_DB_PATH:dbPath,BHUMI_ORIGIN:origin,BHUMI_ADMIN_EMAIL:email}=process.env
assert.equal(email,'admin@example.test')
assert.equal(origin,'https://localhost:8443')
assert.equal(process.getuid(),1000)
assert.match(readFileSync('/proc/self/status','utf8'),/^CapEff:\s+0+$/m)
assert.match(readFileSync('/proc/self/status','utf8'),/^NoNewPrivs:\s+1$/m)
assert.match(readFileSync('/proc/mounts','utf8'),/^\S+ \/ \S+ ro,/m)
const options={production:true,dbPath,origin,worker:false}
const phase=process.argv[2]
if(phase==='exercise'){
  const app=createRegisterMiddleware(options)
  let token
  try{
    assert.ok(app.setupInfo().setup)
    token=app.bootstrap('Test administrator',email).token
  }finally{app.close()}
  const result=await runRoles({origin,token,screening:true})
  assert.deepEqual(result,{roles:9,projects:4,closed:1})
}else{
  assert.equal(phase,'recover')
  const bulletin=await (await fetch(origin+'/api/v1/public')).json()
  assert.deepEqual(bulletin.totals,{projects:4,proposed:9,acquired:2.25,possession:2.25})
  const source='/tmp/snapshot.sqlite'
  const snapshot=(...args)=>JSON.parse(execFileSync(process.execPath,['backend/backup.mjs',...args],{encoding:'utf8'}))
  const stats=snapshot(source)
  assert.ok(stats.verified && stats.projects===4 && stats.accounts===12 && stats.documents>0 && stats.audit>0)
  assert.deepEqual(snapshot('--verify',source,stats.sha256),stats)
  const copy='/tmp/restore.sqlite'
  copyFileSync(source,copy)
  assert.throws(()=>createRegisterMiddleware({...options,dbPath:copy,key:randomBytes(32)}),/wrapping key/)
  const restored=createRegisterMiddleware({...options,dbPath:copy})
  try{
    assert.equal(restored.ready(),true)
    assert.equal(restored.setupInfo().setup,false)
    const db=new DatabaseSync(copy,{readOnly:true})
    try{
      for(const table of ['auth_sessions','auth_pairing','auth_limits'])
        assert.equal(db.prepare('SELECT count(*) AS n FROM '+table).get().n,0)
      assert.equal(db.prepare('SELECT count(*) AS n FROM projects').get().n,4)
    }finally{db.close()}
  }finally{restored.close()}
  console.log('PASS restart, snapshot integrity, wrong-key rejection and isolated restore',stats.projects,'projects,',stats.documents,'documents,',stats.accounts,'accounts')
}
