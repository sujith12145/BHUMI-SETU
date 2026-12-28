// Standalone read-only check, also distributed in the deployment ZIP.
// Run on an independent, time-synchronised host with the approved public values.
import {realpathSync} from 'node:fs'
import {request} from 'node:https'
import {isIP} from 'node:net'
import {checkServerIdentity,rootCertificates} from 'node:tls'
import {fileURLToPath} from 'node:url'

// Print only fixed diagnostic messages, never server data, URLs or environment values.
class ReadinessError extends Error {}
function requireCheck(ok,message){
  if(!ok)throw new ReadinessError(message)
}

function deploymentName(value){
  const name=value.toLowerCase()
  return name.length<=253 && name.includes('.') && !isIP(name) &&
    name.split('.').every(label=>/^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/.test(label)) &&
    !/(^|\.)(localhost|local|test|invalid|example|example\.(com|net|org))$/.test(name)
}

export function isDeploymentOrigin(origin){
  if(typeof origin!=='string'||!URL.canParse(origin))return false
  const site=new URL(origin)
  return site.protocol==='https:'&&site.origin===origin&&deploymentName(site.hostname)
}

function settings(env,args){
  const rehearsal=args.length===1&&args[0]==='--rehearsal'
  requireCheck(rehearsal||args.length===0,'Use --rehearsal only for the private localhost service.')
  const origin=env.BHUMI_ORIGIN
  requireCheck(env.NODE_TLS_REJECT_UNAUTHORIZED!=='0','Certificate validation must be enabled.')
  if(rehearsal){
    requireCheck(origin==='https://localhost:8443','Rehearsal requires the private localhost service.')
    return {origin,rehearsal}
  }
  requireCheck(isDeploymentOrigin(origin),'Set BHUMI_ORIGIN to the exact approved public HTTPS origin.')
  const flags=[...process.execArgv,env.NODE_OPTIONS||''].join(' ')
  requireCheck(!env.NODE_EXTRA_CA_CERTS && !env.SSL_CERT_FILE && !env.SSL_CERT_DIR &&
    !env.NODE_USE_SYSTEM_CA && !/--use[-_](?:system|openssl)[-_]ca/.test(flags),
  'Run the public check without custom certificate trust overrides.')
  const text=(v,n)=>v?.trim()&&v.length<=n&&!/[\p{Cc}<>]/u.test(v)
  const {BHUMI_OPERATOR_NAME:operator,BHUMI_RETENTION_NOTICE:retention,BHUMI_SUPPORT_EMAIL:contact}=env
  requireCheck(text(operator,160)&&text(retention,500)&&text(contact,254)&&
    /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(contact)&&deploymentName(contact.split('@')[1]),
  'Set the approved BHUMI_OPERATOR_NAME, BHUMI_RETENTION_NOTICE and BHUMI_SUPPORT_EMAIL.')
  return {origin,rehearsal,expected:{operator:operator.trim(),retention:retention.trim(),contact}}
}

async function get({origin,rehearsal},path,status){
  const start=Date.now()
  const options={
    method:'GET',agent:false,rejectUnauthorized:true,minVersion:'TLSv1.2',checkServerIdentity,
    // A local rehearsal may use its private mounted chain. An external pass
    // always requires a chain to Node's bundled public trust anchors.
    ...(!rehearsal?{ca:rootCertificates}:{}),
    signal:AbortSignal.timeout(12000),
  }
  const response=await new Promise((resolve,reject)=>{
    const req=request(origin+path,options,resolve)
    req.on('error',reject)
    req.end()
  })
  try{
    const {socket,headers:h}=response
    const end=Date.now()
    requireCheck(socket.authorized===true,'The HTTPS certificate was not verified.')
    const expires=Date.parse(socket.getPeerCertificate().valid_to)
    requireCheck(expires>end+(rehearsal?3600000:7*86400000),'The HTTPS certificate expires too soon.')
    requireCheck(response.statusCode===status,'Unexpected HTTP status. Check readiness, routing and access controls.')
    requireCheck(Math.abs(Date.parse(h.date)-(start+end)/2)<10000,'Check server and operator clocks before MFA sign-in.')
    requireCheck(/^\s*max-age=[1-9]\d*\s*(?:;|$)/i.test(h['strict-transport-security']||'')&&
      /(?:^|;)\s*frame-ancestors\s+'none'\s*(?:;|$)/i.test(h['content-security-policy']||'')&&
      h['x-content-type-options']==='nosniff','Check HSTS, frame restrictions and content type protection.')
    if(path.startsWith('/api/')){
      requireCheck(/(?:^|,)\s*no-store\s*(?:,|$)/i.test(h['cache-control']||''),'API responses must forbid storage.')
    }
    let body=''
    response.setEncoding('utf8')
    for await(const chunk of response){
      body+=chunk
      requireCheck(body.length<=2_000_000,'Unexpected response size.')
    }
    requireCheck(response.complete,'An HTTPS response was incomplete.')
    return body
  }finally{response.destroy()}
}

export async function checkDeployment(env,args){
  const config=settings(env,args)
  const probe=(path,status=200)=>get(config,path,status)
  requireCheck(await probe('/readyz')==='ready'&&await probe('/healthz')==='ok','The service is not healthy and ready.')
  const page=await probe('/')
  const links=new Set([...page.matchAll(/(?:href|src)="(\/assets\/[\w.-]+\.(?:css|js))"/g)].map(m=>m[1]))
  requireCheck(links.size>=2&&links.size<=100,'Check the production asset list.')
  for(const path of links)requireCheck((await probe(path)).length>0,'An application asset was empty.')
  const session=JSON.parse(await probe('/api/auth/session'))
  requireCheck(session?.user===null&&session.csrf===''&&session.expiresAt===0&&
    session.localPairing===false&&typeof session.setup==='boolean','Unexpected anonymous sign-in state.')
  const before=Date.now()
  const {serverTime}=JSON.parse(await probe('/api/auth/time'))
  requireCheck(Number.isFinite(serverTime)&&Math.abs(serverTime-(before+Date.now())/2)<10000,'App clock differs from the operator clock.')
  await probe('/api/v1/register',401)
  await probe('/api/auth/users',401)
  const support=JSON.parse(await probe('/api/v1/support'))
  const keys=Object.keys(support)
  requireCheck(keys.length===3&&['contact','operator','retention'].every(key=>Object.hasOwn(support,key)),
    'Unexpected public support fields.')
  if(!config.rehearsal){
    requireCheck(session.setup===false,'Finish private administrator activation before exposing the service.')
    requireCheck(Object.entries(config.expected).every(([key,value])=>support[key]===value),
      'Public contact, operator or retention details differ from the approved values.')
  }
  return {rehearsal:config.rehearsal,setup:session.setup}
}

if(process.argv[1]&&realpathSync(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const {rehearsal,setup}=await checkDeployment(process.env,process.argv.slice(2))
    if(rehearsal)console.log('PASS private localhost HTTPS rehearsal. Setup pending:',setup)
    else console.log('PASS public TLS, headers, clocks, app assets, approved support details, completed setup and anonymous access controls.')
  }catch(error){
    console.error(error instanceof ReadinessError?error.message:'Deployment check failed. Verify the HTTPS certificate, connection and response format.')
    process.exitCode=1
  }
}
