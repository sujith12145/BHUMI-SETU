// Private Windows client for the one local WSL rehearsal. The public website
// has no endpoint for issuing an administrator invitation. Only an operator
// with control of this Docker host can invoke the normal first-use bootstrap.
import {execFileSync} from 'node:child_process'
import {request} from 'node:https'
import {checkServerIdentity} from 'node:tls'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import QRCode from 'qrcode'
import {generateURI} from 'otplib'
import {showPrivateWindow} from './rotate-local.mjs'
import {pilotCertificates} from './register/pilot-tls.mjs'

const origin='https://localhost:8443'
const email='admin@bhumi.local'
const blocked=message=>({stage:'blocked',environment:'docker',message})
const retry=message=>({stage:'replace',message})
const already='An administrator has already activated. Use the Docker sign-in. This tool cannot reset an existing account.'
const unavailable='Could not confirm private setup. Check Docker and the local certificate. Keep your new entry if you already submitted credentials.'

function wsl(args,input){
  // No invocation through a shell. Never forward captured output or exceptions.
  try{
    return execFileSync(join(process.env.SystemRoot,'System32','wsl.exe'),['-d','Ubuntu','--exec',...args],
      {input,windowsHide:true,stdio:'pipe',encoding:'utf8',maxBuffer:16384,timeout:20000}).trim()
  }catch{throw Error('Private Docker operation failed')}
}
function issueInvitation(){
  // Run the existing transaction inside the already running container. The
  // invitation travels only on an inherited pipe and never in the argument list.
  const code=wsl(['docker','--host','unix:///var/run/docker.sock','exec','-i',
    'bhumisetu-rehearsal-register-1','node','--no-warnings','--input-type=module','-'],`
    import {createRegisterMiddleware} from './backend/register/index.mjs'
    const {BHUMI_ORIGIN:origin,BHUMI_DB_PATH:dbPath,BHUMI_ADMIN_EMAIL:email,BHUMI_ADMIN_NAME:name}=process.env
    if(process.stdout.isTTY||process.env.NODE_ENV!=='production'||origin!=='https://localhost:8443'||
      dbPath!=='/var/lib/bhumisetu/staff.sqlite'||email!=='admin@bhumi.local')process.exit(1)
    const register=createRegisterMiddleware({dbPath,origin,production:true,worker:false})
    try{process.stdout.write(register.bootstrap(name,email).token)}finally{register.close()}
  `)
  if(!/^[A-Za-z0-9_-]{43}$/.test(code))throw Error()
  return code
}

export function readPilotCertificates(){
  const dir='/var/lib/bhumisetu-rehearsal'
  const enabled=wsl(['find',dir,'-maxdepth','2','-path',dir+'/tls/enabled','-print'])
  if(!enabled)return {pem:wsl(['cat',dir+'/localhost.crt']),rootPem:undefined}
  return {pem:wsl(['cat',dir+'/tls/live/current/localhost.crt']),rootPem:wsl(['cat',dir+'/tls/live/root.crt'])}
}

export function localClient(pem,rootPem){
  const {cert,root}=pilotCertificates(pem,rootPem)
  return (route,body,session)=>new Promise((resolve,reject)=>{
    const headers={Host:'localhost:8443',Origin:origin,'Content-Type':'application/json'}
    if(session){headers.Cookie=session.cookie;headers['x-csrf-token']=session.csrf}
    const req=request({host:'127.0.0.1',port:8443,servername:'localhost',agent:false,ca:root.toString(),
      rejectUnauthorized:true,minVersion:'TLSv1.2',
      checkServerIdentity:(_,peer)=>checkServerIdentity('localhost',peer)||
        (cert.raw.equals(peer.raw)?undefined:Error('Local certificate changed')),
      headers,method:body?'POST':'GET',path:'/api/auth/'+route,signal:AbortSignal.timeout(12000)},res=>{
      let raw=''
      res.setEncoding('utf8')
      res.on('data',chunk=>{raw+=chunk;if(raw.length>16384)res.destroy(Error())})
      res.on('error',reject)
      res.on('end',()=>{
        try{
          const cookie=res.headers['set-cookie']?.[0]?.split(';')[0]
          resolve({status:res.statusCode,data:JSON.parse(raw),cookie})
        }catch{reject(Error())}
      })
    })
    req.on('error',reject)
    req.end(body?JSON.stringify(body):undefined)
  })
}

export async function dockerProtocol(api,issue){
  const setup=async()=>{
    const {status,data}=await api('session')
    if(status!==200||data.user!==null||data.localPairing!==false||typeof data.setup!=='boolean')throw Error()
    return data.setup
  }
  if(!await setup())return {hello:blocked(already)}
  let stage='start',invitation,expiresAt,attempts=0
  const cancel=()=>{stage='closed';invitation=undefined}
  return {
    hello:{environment:'docker',stage},cancel,
    async receive(line){
      try{
        if(line.length>8192)throw Error()
        const input=JSON.parse(line)
        if(stage==='start'&&input.action==='start'){
          stage='checking'
          if(!await setup()){cancel();return blocked(already)}
          invitation=issue()
          const {status,data}=await api('enroll',{token:invitation})
          if(status!==200||data.email!==email||!Number.isFinite(data.expiresAt)||
             !/^[A-Z2-7]{16,128}$/.test(data.secret)||!Number.isFinite(data.serverTime)||
             Math.abs(data.serverTime-Date.now())>10000)throw Error()
          // A different issuer prevents authenticators from overwriting the
          // Windows account, even if both registers use the same login email.
          const label='Docker / '+email
          const uri=generateURI({issuer:'BhumiSetu Docker',label:email,secret:data.secret})
          const png=await QRCode.toBuffer(uri,{type:'png',margin:4,scale:6,errorCorrectionLevel:'M'})
          expiresAt=Math.min(data.expiresAt,Date.now()+15*60000)
          stage='replace'
          return {stage,label,expiresAt,qr:png.toString('base64')}
        }
        if(stage!=='replace'||input.action!=='replace'||!invitation)throw Error()
        if(Date.now()>=expiresAt){cancel();return blocked('This setup expired. Reopen the window for a new entry.')}
        const {password,confirm,code}=input
        if(typeof password!=='string'||password!==confirm||[...password.normalize('NFC')].length<15||
           [...password.normalize('NFC')].length>128)return retry('Enter the same 15 to 128 character password twice.')
        if(typeof code!=='string'||!/^\d{6}$/.test(code))return retry('Enter the six digits from the new Docker entry.')
        stage='checking'
        const {status,data,cookie}=await api('activate',{token:invitation,password,code})
        if((status===400||status===401)&&++attempts<5){
          stage='replace'
          return retry(status===400?'Choose another password. Avoid your name or email.':'Check the new Docker entry and use a fresh code.')
        }
        cancel()
        if(status!==200||data.user?.role!=='Admin'||data.user.email!==email||
          !/^__Host-bhumi=[\w-]{43}$/.test(cookie)||!data.csrf)throw Error()
        const end=await api('logout',{}, {cookie,csrf:data.csrf})
        if(end.status!==200||end.data.ok!==true||await setup())throw Error()
        return {stage:'done'}
      }catch{cancel();return blocked(unavailable)}
    },
  }
}

async function run(){
  if(process.platform!=='win32'||process.env.NODE_DEBUG||process.env.NODE_OPTIONS||
    process.env.NODE_TLS_REJECT_UNAUTHORIZED==='0'||process.execArgv.some(s=>s.startsWith('--inspect')))throw Error()
  let protocol
  try{
    const {pem,rootPem}=readPilotCertificates()
    protocol=await dockerProtocol(localClient(pem,rootPem),issueInvitation)
  }catch{protocol={hello:blocked(unavailable)}}
  await showPrivateWindow(protocol,protocol.cancel)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  run().catch(()=>{console.error('Could not start the private Docker setup window.');process.exitCode=1})
}
