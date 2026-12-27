import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {DatabaseSync} from 'node:sqlite'
import {generateSync} from 'otplib'
import {mkdtempSync,readFileSync,writeFileSync,readdirSync,unlinkSync,rmdirSync} from 'node:fs'
import {createHash,randomBytes,randomUUID} from 'node:crypto'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {openStore} from './store.mjs'
import {createAuth} from './auth.mjs'

function fixture(t){
  const temp=mkdtempSync(join(tmpdir(),'bhumi-restore-'))
  const dbPath=join(temp,'test.sqlite'),dest=join(temp,'snapshot.sqlite'),secret=join(temp,'secret.key')
  const key=randomBytes(32)
  writeFileSync(secret,key.toString('base64'),{mode:0o600})
  const person={role:'Agency',id:randomUUID(),name:'Synthetic operator',email:'example@test.invalid',agency:'Example Works',state:'Kerala',district:'Idukki'}
  const data=Buffer.from('%PDF-1.4 Synthetic document contents')
  const projectName='Example protected record'
  const store=openStore({dbPath,key})
  let copy
  t.after(()=>{
    copy?.close()
    store.close()
    for(const file of readdirSync(temp))unlinkSync(join(temp,file))
    rmdirSync(temp)
  })
  const auth=createAuth({...store,secure:true})
  const setup=auth.bootstrap()
  const saved=store.save(person,null,{requestId:randomUUID(),
    proposal:{...person,name:projectName,sector:'Irrigation',purpose:'Internal project purpose',due:'2099-01-01',
      parcels:[{area:12.5,village:'Village 23',survey:'1234-A',familyLinks:[]}]},
    file:{name:'Protected plan.pdf',data:'data:application/pdf;base64,'+data.toString('base64')}})
  const options={windowsHide:true,encoding:'utf8',env:{...process.env,BHUMI_DB_PATH:dbPath,BHUMI_KEY_FILE:secret}}
  const cli=(...args)=>spawnSync(process.execPath,['backend/backup.mjs',...args],options)
  const restore=()=>copy=openStore({dbPath:dest,key})
  return {temp,dest,key,secret,person,data,projectName,setup,saved,auth,store,options,cli,restore}
}

test('encrypted register reopens and a snapshot restores with documents but without invitations',t=>{
  const {dest,key,person,data,projectName,setup,saved,store,cli,restore}=fixture(t)
  const db=store.db
  db.exec("INSERT INTO auth_limits VALUES('fixture',1,5000)")
  db.prepare('INSERT INTO auth_pairing VALUES(?,?,?)').run('fixture code','fixture ticket',Date.now()+60000)
  const result=cli(dest)
  assert.equal(result.status,0,result.stderr)
  const bytes=readFileSync(dest)
  const sha256=createHash('sha256').update(bytes).digest('hex')
  assert.equal(JSON.parse(result.stdout).sha256,sha256)
  assert.equal(cli('--verify',dest,sha256).status,0)
  assert.equal(cli('--verify',dest,'0'.repeat(64)).status,1)
  assert.deepEqual(readFileSync(dest),bytes)
  for(const needle of [key,data,person.email,person.name,projectName,'Protected plan.pdf','admin@bhumi.local',setup.token])
    assert.equal(bytes.includes(needle),false)
  assert.throws(()=>openStore({dbPath:dest,key:randomBytes(32)}),/Unable to open/)
  const copy=restore()
  assert.equal(copy.db.prepare('SELECT count(*) AS n FROM auth_accounts WHERE invite IS NOT NULL OR otp IS NOT NULL OR valid_until IS NOT NULL').get().n,0)
  assert.equal(copy.db.prepare('SELECT count(*) AS n FROM auth_sessions').get().n,0)
  assert.equal(copy.db.prepare('SELECT count(*) AS n FROM auth_limits').get().n,0)
  assert.equal(copy.db.prepare('SELECT count(*) AS n FROM auth_pairing').get().n,0)
  assert.equal(db.prepare('SELECT count(*) AS n FROM auth_limits').get().n,1)
  assert.equal(db.prepare('SELECT count(*) AS n FROM auth_pairing').get().n,1)
  assert.equal(db.prepare('SELECT count(*) AS n FROM auth_accounts WHERE invite IS NOT NULL').get().n,1)
  const p=copy.read(person,saved.id)
  assert.equal(p.name,projectName)
  assert.deepEqual(copy.file(person,p,p.documents[0].id).data,data)
  assert.throws(()=>copy.db.exec('UPDATE audit SET record=NULL'),/append-only/)
})

test('active account credentials survive while issued sessions do not',async t=>{
  const {auth,setup,store,cli,dest,restore}=fixture(t)
  const req={method:'POST',headers:{}}
  const res={setHeader:()=>{}}
  const {secret}=await auth.handle(req,res,'/api/auth/enroll',setup)
  await auth.handle(req,res,'/api/auth/activate',{token:setup.token,code:generateSync({secret}),password:randomUUID()})
  const result=cli(dest)
  assert.equal(result.status,0,result.stderr)
  const copy=restore()
  assert.equal(store.db.prepare('SELECT count(*) AS n FROM auth_sessions').get().n,1)
  assert.equal(copy.db.prepare('SELECT count(*) AS n FROM auth_sessions').get().n,0)
  const credentials="SELECT password,otp FROM auth_accounts WHERE status='active'"
  assert.deepEqual(copy.db.prepare(credentials).get(),store.db.prepare(credentials).get())
})

test('document mismatches, audit corruption and incorrect keys fail before publishing',t=>{
  const {store,person,saved,secret,dest,cli,temp}=fixture(t)
  const clean=readdirSync(temp)
  const p=store.read(person,saved.id)
  const original=p.documents[0].hash
  p.documents[0].hash='0'.repeat(64)
  store.write(p)
  const mismatched=cli(dest)
  assert.equal(mismatched.status,1)
  assert.match(mismatched.stderr,/checksum mismatch/)
  p.documents[0].hash=original
  store.write(p)
  store.db.exec("INSERT INTO audit(record) VALUES('not ciphertext')")
  assert.equal(cli(dest).status,1)
  writeFileSync(secret,randomBytes(32).toString('base64'))
  assert.equal(cli(dest).status,1)
  assert.deepEqual(readdirSync(temp),clean)
})

test('same-path concurrent backups publish once, existing files and invalid snapshots stay unchanged',async t=>{
  const {options,cli,dest,temp}=fixture(t)
  const run=async()=>{
    const child=spawn(process.execPath,['backend/backup.mjs',dest],{...options,stdio:'ignore'})
    return (await once(child,'exit'))[0]
  }
  assert.deepEqual((await Promise.all([run(),run()])).sort(),[0,1])
  assert.equal(cli('--verify',dest).status,0)
  const db=new DatabaseSync(dest)
  try{db.exec("INSERT INTO auth_limits VALUES('non-empty',1,1000)")}finally{db.close()}
  const before=readFileSync(dest)
  assert.equal(cli('--verify',dest).status,1)
  assert.equal(cli(dest).status,1)
  assert.deepEqual(readFileSync(dest),before)
  assert.ok(!readdirSync(temp).some(file=>file.startsWith('.bhumi-staging-')))
})
