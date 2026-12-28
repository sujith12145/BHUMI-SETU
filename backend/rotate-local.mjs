// Local Windows installation only. The WPF window exchanges messages on
// inherited anonymous pipes. There is no HTTP listener or terminal input.
import {spawn} from 'node:child_process'
import {lstatSync,realpathSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createInterface} from 'node:readline'
import {fileURLToPath} from 'node:url'
import QRCode from 'qrcode'
import {createAuth} from './register/auth.mjs'
import {openStore} from './register/store.mjs'
import {RegisterError} from './register/workflow.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const unavailable='Open the original local Windows register with the profile that created it. Check that setup has finished.'
const blocked=message=>({stage:'blocked',message})

function localStore(){
  if(process.platform!=='win32'||process.env.NODE_ENV==='production'||process.env.BHUMI_KEY_FILE||
     process.env.BHUMI_DB_PATH||process.env.BHUMI_ORIGIN||process.execArgv.some(a=>a.startsWith('--inspect')))throw Error()
  const dir=resolve(root,'.local-data')
  const dbPath=join(dir,'staff.sqlite')
  if(!lstatSync(dir).isDirectory())throw Error()
  for(const path of [dbPath,join(dir,'local.dpapi')]){
    const info=lstatSync(path)
    if(!info.isFile()||!info.size||info.nlink!==1||realpathSync.native(path).toLowerCase()!==path.toLowerCase())throw Error()
  }
  return openStore({dbPath})
}

export function windowProtocol(rotation){
  let stage='current'
  return {
    hello:{stage,email:rotation.email},
    async receive(line){
      try{
        if(line.length>8192)throw Error()
        const request=JSON.parse(line)
        if(stage==='current'&&request.action==='verify'){
          const {uri,label,expiresAt}=await rotation.verify(request)
          const png=await QRCode.toBuffer(uri,{type:'png',margin:4,scale:6,errorCorrectionLevel:'M'})
          stage='replace'
          return {stage,label,expiresAt,qr:png.toString('base64')}
        }
        if(stage==='replace'&&request.action==='replace'){
          await rotation.replace(request)
          stage='done'
          return {stage}
        }
        throw Error()
      }catch(error){
        const expected=error instanceof RegisterError
        if(expected&&(error.status===400||error.status===401))return {stage,message:error.message}
        rotation.cancel()
        stage='blocked'
        return blocked(expected?error.message:'The request stopped. Close this window and try again.')
      }
    },
  }
}

export async function showPrivateWindow(protocol,cancel=()=>{}){
  const powershell=join(process.env.SystemRoot,'System32','WindowsPowerShell','v1.0','powershell.exe')
  let child
  try{
    child=spawn(powershell,['-NoLogo','-NoProfile','-NonInteractive','-STA','-WindowStyle','Hidden',
      '-File',join(root,'scripts','rotate-window.ps1')],{
      cwd:root,windowsHide:true,stdio:['pipe','pipe','ignore'],
    })
    const closed=new Promise(resolve=>{
      child.once('error',()=>resolve(1))
      child.once('close',code=>resolve(code??1))
    })
    child.stdin.on('error',cancel)
    child.once('exit',cancel)
    const send=data=>child.stdin.write(JSON.stringify(data)+'\n')
    const lines=createInterface({input:child.stdout,crlfDelay:Infinity})
    send(protocol.hello)
    protocol.hello=null
    for await(const line of lines){
      if(!protocol.receive)break
      const response=await protocol.receive(line)
      send(response)
      if(response.stage==='blocked'||response.stage==='done')break
    }
    if(await closed)throw Error()
  }finally{
    cancel()
    if(child?.exitCode===null&&!child.killed)child.kill()
  }
}

async function run(){
  let store,rotation,protocol
  try{
    try{
      store=localStore()
      const {db,vault,audit}=store
      rotation=createAuth({db,vault,audit,secure:false,localRotation:true}).rotationWindow()
      protocol=windowProtocol(rotation)
    }catch(error){
      protocol={hello:blocked(error instanceof RegisterError?error.message:unavailable)}
    }
    await showPrivateWindow(protocol,()=>rotation?.cancel())
  }finally{store?.close()}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  run().catch(()=>{
    console.error('BhumiSetu could not open the private Windows window. Check the local installation.')
    process.exitCode=1
  })
}
