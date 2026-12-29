import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {randomBytes,X509Certificate} from 'node:crypto'
import {once} from 'node:events'
import fs from 'node:fs'
import {get} from 'node:https'
import {syncBuiltinESMExports} from 'node:module'
import {tmpdir} from 'node:os'
import {dirname,join,resolve} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {generateSync} from 'otplib'
import {createAuth} from '../backend/register/auth.mjs'
import {createVault} from '../backend/register/vault.mjs'
import {dockerProtocol,localClient} from '../backend/setup-docker.mjs'
import {createPilotServer,pilotDirectory} from '../backend/register/pilot-tls.mjs'

test('pilot renewal is restricted to the dedicated direct HTTPS mount and origin',()=>{
  const dir='/run/pilot-tls'
  const env={BHUMI_PILOT_TLS:'1',BHUMI_ORIGIN:'https://localhost:8443',NODE_EXTRA_CA_CERTS:dir+'/root.crt',
    BHUMI_CERT_FILE:dir+'/current/localhost.crt',BHUMI_TLS_KEY_FILE:dir+'/current/localhost.key'}
  assert.equal(pilotDirectory({},true),undefined)
  assert.equal(pilotDirectory(env,true),dir)
  assert.throws(()=>pilotDirectory(env,false))
  for(const override of [{BHUMI_TLS_PROXY:'1'},{BHUMI_ORIGIN:'https://agency.example.test'},
    {NODE_EXTRA_CA_CERTS:''},{BHUMI_CERT_FILE:'/other.crt'},{BHUMI_TLS_KEY_FILE:'/other.key'}]){
    assert.throws(()=>pilotDirectory({...env,...override},true))
  }
})

test('pilot reload keeps serving on a failed rotation and retries under the original trust anchor',async t=>{
  const dir=fs.mkdtempSync(join(tmpdir(),'bhumi-tls-'))
  const write=(file,text)=>fs.writeFileSync(join(dir,file),text,{mode:0o600})
  const read=file=>fs.readFileSync(join(dir,file),'utf8')
  const openssl=(...args)=>execFileSync('openssl',args,{cwd:dir,windowsHide:true,stdio:'pipe'})
  t.after(()=>{
    assert.equal(dirname(resolve(dir)),resolve(tmpdir()))
    fs.rmSync(dir,{recursive:true,force:true})
  })
  write('config','[req]\ndistinguished_name=dn\n[dn]\nCN=localhost\n')
  const req=(name,cn,...args)=>openssl('req','-config','config','-new','-newkey','ec','-nodes',
    '-pkeyopt','ec_paramgen_curve:prime256v1','-subj','/CN='+cn,'-keyout',name+'.key',...args)
  const ca='basicConstraints=critical,CA:TRUE'
  const usage='keyUsage=critical,keyCertSign'
  const purpose='extendedKeyUsage=serverAuth'
  const id=randomBytes(8).toString('hex')
  req('root','BhumiSetu Pilot Root '+id,'-x509','-days','36525','-addext',ca+',pathlen:1',
    '-addext',usage,'-addext',purpose,'-out','root.crt')
  function issue(name,cn,parent,extensions){
    req(name,cn,'-out','test.csr')
    write('ext',extensions+'\n')
    openssl('x509','-req','-in','test.csr','-CA',parent+'.crt','-CAkey',parent+'.key',
      '-set_serial','0x'+randomBytes(16).toString('hex'),'-extfile','ext','-out',name+'.crt')
  }
  issue('issuer','BhumiSetu Pilot Issuer '+id,'root',ca+',pathlen:0\n'+usage+'\n'+purpose+
    '\nnameConstraints=critical,permitted;DNS:localhost,excluded;DNS:.localhost,'+
    'permitted;IP:127.0.0.1/255.255.255.255,excluded;IP:0:0:0:0:0:0:0:0/0:0:0:0:0:0:0:0')
  function generate(){
    const name='v-'+randomBytes(12).toString('hex')
    fs.mkdirSync(join(dir,name))
    issue(name+'/localhost','localhost','issuer',
      'basicConstraints=critical,CA:FALSE\nextendedKeyUsage=serverAuth\nsubjectAltName=DNS:localhost,IP:127.0.0.1')
    const pem=read(name+'/localhost.crt')+read('issuer.crt')
    write(name+'/localhost.crt',pem)
    return {name,pem,fingerprint:new X509Certificate(pem).fingerprint256}
  }
  const a=generate(),b=generate(),root=read('root.crt')
  assert.equal(typeof localClient(a.pem,root),'function')
  assert.throws(()=>localClient(a.pem))
  assert.throws(()=>localClient(a.pem,read('issuer.crt')))
  assert.throws(()=>localClient(a.pem+root,root))
  req('legacy','localhost','-x509','-addext','basicConstraints=critical,CA:FALSE','-addext',purpose,
    '-addext','subjectAltName=DNS:localhost,IP:127.0.0.1','-out','legacy.crt')
  assert.equal(typeof localClient(read('legacy.crt')),'function')

  // Windows can require elevated rights to make a symlink. Only simulate
  // its relative target. Key parsing and HTTPS handshakes use real files.
  let current=a.name
  const readlink=fs.readlinkSync
  const link=t.mock.method(fs,'readlinkSync',(path,...args)=>path===join(dir,'current')?current:readlink(path,...args))
  syncBuiltinESMExports()
  t.after(()=>{link.mock.restore();syncBuiltinESMExports()})
  t.mock.timers.enable({apis:['setInterval']})
  const server=createPilotServer(dir,(_,res)=>res.end('ok'))
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  const fingerprint=()=>new Promise((resolve,reject)=>{
    get({host:'127.0.0.1',port:server.address().port,servername:'localhost',agent:false,ca:root},res=>{
      resolve(res.socket.getPeerCertificate().fingerprint256)
      res.resume()
    }).on('error',reject)
  })
  assert.equal(await fingerprint(),a.fingerprint)
  current=b.name
  const file=b.name+'/localhost.key',key=read(file)
  write(file,read(a.name+'/localhost.key'))
  t.mock.timers.tick(3000)
  assert.equal(await fingerprint(),a.fingerprint)
  write(file,key)
  write('root.crt',read('issuer.crt'))
  t.mock.timers.tick(3000)
  assert.equal(await fingerprint(),b.fingerprint)
})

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
