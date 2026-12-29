import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline/promises'
import {createServer as createTLS} from 'node:https'
import {existsSync,createReadStream,readFileSync,statSync} from 'node:fs'
import {resolve,extname} from 'node:path'
import {createRegisterMiddleware} from './register/index.mjs'
import {createScreening} from './register/screening.mjs'
import {createPilotServer,pilotDirectory} from './register/pilot-tls.mjs'

const env=process.env
const production=process.argv.includes('--production')||env.NODE_ENV==='production'
const bootstrap=process.argv.includes('--bootstrap')
const origin=production?env.BHUMI_ORIGIN:undefined
const pilotTLS=pilotDirectory(env,production)
const port=Number(env.BHUMI_PORT||5174)
const files=resolve('dist')
const launch=process.argv.includes('--interactive')
const hosted=production&&origin&&new URL(origin).protocol==='https:'&&
  !['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname)
if(!bootstrap&&!existsSync(resolve(files,'index.html')))throw Error('Build the application with npm run build before starting.')
if(production&&!env.BHUMI_DB_PATH)throw Error('BHUMI_DB_PATH is required in production. Use a separate persistent volume.')
if(production&&!bootstrap&&!(env.BHUMI_CERT_FILE&&env.BHUMI_TLS_KEY_FILE)&&env.BHUMI_TLS_PROXY!=='1')
  throw Error('Configure a TLS certificate and key or an HTTPS proxy on this host.')
if(production && launch)throw Error('Interactive startup is local only.')
if(hosted){
  const text=(value,max)=>value?.trim()&&value.length<=max&&!/[\p{Cc}<>]/u.test(value)
  const address=value=>text(value,254)&&/^[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(value)&&!value.toLowerCase().endsWith('@bhumi.local')
  if(!text(env.BHUMI_OPERATOR_NAME,160)||!text(env.BHUMI_RETENTION_NOTICE,500)||!address(env.BHUMI_SUPPORT_EMAIL))
    throw Error('Configure BHUMI_OPERATOR_NAME, BHUMI_SUPPORT_EMAIL and BHUMI_RETENTION_NOTICE before hosting.')
  if(!env.BHUMI_CLAMD_SOCKET)throw Error('Hosted registers require BHUMI_CLAMD_SOCKET for document screening.')
  if(!text(env.BHUMI_ADMIN_NAME,120)||!address(env.BHUMI_ADMIN_EMAIL))
    throw Error('Configure a named first administrator and verified address.')
}
const screening=env.BHUMI_CLAMD_SOCKET?createScreening(env.BHUMI_CLAMD_SOCKET):undefined
if(launch && !process.stdin.isTTY)throw Error('Open this launcher in a private terminal.')
const register=createRegisterMiddleware({
  dbPath:env.BHUMI_DB_PATH,production,origin,worker:false,trustFile:env.BHUMI_TRUST_FILE,
  localPairing:!production,
  support:{contact:env.BHUMI_SUPPORT_EMAIL,operator:env.BHUMI_OPERATOR_NAME,retention:env.BHUMI_RETENTION_NOTICE},
  screening,
  alertGateway:env.BHUMI_ALERT_URL?{url:env.BHUMI_ALERT_URL,token:readFileSync(env.BHUMI_ALERT_TOKEN_FILE,'utf8').trim()}:undefined,
})
async function pairBrowser(){
  const url='http://127.0.0.1:'+port+'/'
  const info=register.setupInfo()
  console.log('\nOpen '+url+' on this computer.')
  if(process.platform==='win32'&&!register.waitingBrowser())spawn('explorer.exe',[url],{windowsHide:true,stdio:'ignore'}).unref()
  if(!info.setup){
    console.log('This register already has an administrator. Use your email, password and authenticator to sign in.')
    return
  }
  console.log('\nFirst administrator setup\n')
  console.log('1. Choose "Pair this browser" on the local BhumiSetu page.')
  console.log('2. Enter the eight characters shown in your own browser below.')
  console.log('   This gives that browser permission to create the first administrator.')
  console.log('   Never enter a code from another person, email, chat or website.')
  console.log('3. Finish in that browser. The current long setup code will be replaced only after approval.\n')
  const input=createInterface({input:process.stdin,output:process.stdout})
  try{
    while(register.setupInfo().setup) {
      const value=await input.question('Browser pairing code (or Enter to cancel): ')
      if(!value.trim())break
      try{
        register.approvePair(value,env.BHUMI_ADMIN_NAME,env.BHUMI_ADMIN_EMAIL)
        console.log('Approved. You have 15 minutes to choose your password and pair an authenticator in the browser.')
        break
      }catch(e){if(!e.status)throw e;console.log(e.message)}
    }
  }finally{input.close()}
}
function setup(){
  if(!process.stdout.isTTY)throw Error('Run setup in a private interactive terminal. Redirected setup output is disabled.')
  try {
    const {token}=register.bootstrap(env.BHUMI_ADMIN_NAME,env.BHUMI_ADMIN_EMAIL)
    console.log('\nAdministrator activation ('+(env.BHUMI_ADMIN_EMAIL||'admin@bhumi.local')+')')
    console.log('Private one-time code, valid for 24 hours. Do not share or capture this screen.\n\n'+token+'\n')
    console.log('Create a password and pair an authenticator in the browser. Running setup again invalidates previous codes.')
  } catch(e) {
    if(e.status===409)console.log('Administrator already activated. Use your staff sign-in.')
    else throw e
  }
}
if(bootstrap) {
  try{setup()}finally{register.close()}
} else {
  const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
    '.woff2':'font/woff2','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.pdf':'application/pdf'}
  const known=new Set(['/','/index.html','/manifest.json','/favicon.svg','/sw.js','/proposal.pdf'])
  async function handle(req,res){
    res.setHeader('Content-Security-Policy',"default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self'")
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Permissions-Policy','geolocation=(self), camera=(), microphone=(), payment=()')
    res.setHeader('Cross-Origin-Opener-Policy','same-origin')
    res.setHeader('Cross-Origin-Resource-Policy','same-origin')
    res.setHeader('Cache-Control','no-store')
    if(production)res.setHeader('Strict-Transport-Security','max-age=31536000')
    const path=req.url.split('?')[0]
    const host=req.headers.host
    if(production ? host!==new URL(origin).host : !['127.0.0.1:'+port,'localhost:'+port].includes(host)){
      res.writeHead(403);return res.end()
    }
    if(path.startsWith('/api/'))return register(req,res,()=>{res.writeHead(404);res.end()})
    if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}
    if(path==='/healthz'){res.writeHead(200);return res.end('ok')}
    if(path==='/readyz'){
      const ok=register.ready()&&(!screening||await screening.ready())
      res.writeHead(ok?200:503)
      return res.end(ok?'ready':'unavailable')
    }
    const asset=/^\/assets\/[\w.-]+\.(?:js|css|woff2|svg|png)$/.test(path)
    if(!known.has(path)&&!asset){res.writeHead(404);return res.end('Not found')}
    const file=path==='/proposal.pdf'?resolve('output/pdf/BHUMI-SETU-Proposal.pdf'):resolve(files,path==='/'?'index.html':path.slice(1))
    const info=statSync(file,{throwIfNoEntry:false})
    if(!info?.isFile()){res.writeHead(404);return res.end('Not found')}
    // The inline file:// launcher hint is only for a direct-open copy of index.html.
    if(file.endsWith('index.html')){
      res.setHeader('Content-Type',types['.html'])
      return res.end(readFileSync(file,'utf8').replace(/<script>\s*if \(location.protocol[\s\S]*?<\/script>/,''))
    }
    res.setHeader('Content-Type',types[extname(file)])
    res.setHeader('Content-Length',info.size)
    if(asset)res.setHeader('Cache-Control','public,max-age=31536000,immutable')
    if(req.method==='HEAD')return res.end()
    createReadStream(file).on('error',()=>res.destroy()).pipe(res)
  }
  const direct=production && env.BHUMI_TLS_PROXY!=='1'
  const respond=(req,res)=>{
    if(hosted){
      // Keep operator metrics independent of case evidence. Never put request
      // URLs, identifiers, cookies, addresses or payloads in container logs.
      const start=performance.now()
      const group=req.url.startsWith('/api/auth/')?'identity':req.url.startsWith('/api/')?'register':'site'
      res.once('close',()=>console.log(JSON.stringify({at:new Date().toISOString(),group,
        status:res.writableFinished?res.statusCode:499,ms:Math.round(performance.now()-start)})))
    }
    handle(req,res).catch(()=>{
      if(res.headersSent)return res.destroy()
      res.writeHead(500);res.end('Service unavailable')
    })
  }
  const server=pilotTLS?createPilotServer(pilotTLS,respond):
    direct?createTLS({cert:readFileSync(env.BHUMI_CERT_FILE),key:readFileSync(env.BHUMI_TLS_KEY_FILE),minVersion:'TLSv1.2'},respond):createServer(respond)
  server.on('connection',socket=>socket.setTimeout(60000,()=>socket.destroy()))
  server.maxConnections=512
  server.requestTimeout=30000
  server.headersTimeout=10000
  server.keepAliveTimeout=5000
  server.on('error',async e=>{
    try{
      if(e.code!=='EADDRINUSE')throw e
      if(launch){
        const status=await fetch('http://127.0.0.1:'+port+'/api/auth/session',{redirect:'error',signal:AbortSignal.timeout(4000)})
          .then(r=>r.ok?r.json():null).catch(()=>null)
        if(status?.localPairing===true||status?.setup===false){
          console.log('BhumiSetu is already running.')
          await pairBrowser()
          return
        }
      }
      console.error('Port is already in use. If an older copy of BhumiSetu is running, close its terminal before restarting.')
      process.exitCode=1
    }finally{register.close()}
  })
  server.listen(port,direct?(env.BHUMI_BIND||'127.0.0.1'):'127.0.0.1',()=>{
    console.log('BhumiSetu is listening at '+(origin||'http://127.0.0.1:'+port+'/'))
    register.startWorker()
    if(launch)void pairBrowser()
  })
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>server.close(()=>register.close()))
}
