import { openStore } from './store.mjs'
import { createAuth } from './auth.mjs'
import { check, checkAction, RegisterError } from './workflow.mjs'
import {decodeUpload} from './uploads.mjs'
import { createServices } from './services.mjs'

async function readJSON(req,limit) {
  check(req.headers['content-type']?.split(';')[0].trim()==='application/json','Send JSON data.',415)
  check(!req.headers['content-length']||Number(req.headers['content-length'])<=limit,'Payload too large.',413)
  const chunks=[]
  let size=0
  for await(const chunk of req) {
    size+=chunk.length
    check(size<=limit,'Payload too large.',413)
    chunks.push(chunk)
  }
  let data
  try {data=JSON.parse(Buffer.concat(chunks).toString('utf8'))}
  catch {throw new RegisterError(400,'Invalid JSON.')}
  check(data&&typeof data==='object'&&!Array.isArray(data),'Expected a JSON object.')
  return data
}
function send(res,status,body) {
  res.statusCode=status
  res.setHeader('Content-Type','application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}
export function createRegisterMiddleware(options={}) {
  const {origin,production=false}=options
  if (production && (!origin || new URL(origin).protocol!=='https:' || new URL(origin).origin!==origin))
    throw Error('Production requires BHUMI_ORIGIN set to the exact HTTPS origin.')
  const store=openStore(options)
  const hosted=production&&!['localhost','127.0.0.1','[::1]'].includes(new URL(origin).hostname)
  const {db,audit,vault}=store
  const auth=createAuth({db,vault,audit,secure:production,localPairing:options.localPairing===true})
  const services=createServices(store,options)
  const support=options.support??{}
  const info=value=>typeof value==='string'&&!/[\p{Cc}<>]/u.test(value)?value.trim():''
  const contact=info(support.contact)
  const publicInfo={
    contact:contact.length<=254&&/^[\w.+-]+@[\w.-]+\.[a-zA-Z]{2,}$/.test(contact)?contact:'',
    operator:info(support.operator).slice(0,160),retention:info(support.retention).slice(0,500),
  }
  const screen=options.screening
  async function inspect(req,user,bytes,operation){
    if(!screen)return
    try{await screen.scan(bytes)}
    catch(error){
      const flagged=error.status===422
      audit(user,flagged?'file.blocked':'file.unavailable',{operation})
      throw new RegisterError(flagged?422:503,flagged?'File screening blocked this document. Contact your security team.':'File screening unavailable. Please retry later.')
    }
    check(auth.principal(req).id===user.id,'Session changed. Sign in again.',401)
  }
  async function middleware(req,res,next) {
    const path=req.url.split('?')[0]
    if (!path.startsWith('/api/')) return next()
    res.setHeader('Cache-Control','private, no-store')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('Cross-Origin-Resource-Policy','same-origin')
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Content-Security-Policy',"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; sandbox")
    res.setHeader('Vary','Cookie')
    let user
    try {
      const host=req.headers.host
      check(origin?host===new URL(origin).host:/^(localhost|127\.0\.0\.1|\[::1\])(?::\d{1,5})?$/.test(host),'Invalid host.',403)
      check(req.method==='GET'||req.method==='POST','Method not allowed.',405)
      check(!req.headers['sec-fetch-site']||['same-origin','none'].includes(req.headers['sec-fetch-site']),'Same-origin requests only.',403)
      if (req.method==='POST'||req.headers.origin)
        check(req.headers.origin===(origin||'http://'+host),'Use the registered site origin.',403)
      check(!req.headers['x-demo-role'],'Demo roles are disabled.',403)
      const post=req.method==='POST'
      if(path==='/api/v1/support'&&!post) return send(res,200,publicInfo)
      if(path==='/api/v1/public'&&!post) return send(res,200,services.published())
      if(path.startsWith('/api/auth/')&&path!=='/api/auth/audit'){
        const body=post?await readJSON(req,8192):undefined
        if(req.headers['x-bhumi-account']&&!['/api/auth/login','/api/auth/enroll','/api/auth/activate'].includes(path)){
          const loggedIn=auth.principal(req)
          check(loggedIn.id===req.headers['x-bhumi-account'],'Session changed. Reload before continuing.',401)
        }
        const result=await auth.handle(req,res,path,body)
        if(result.user?.role==='Surveyor') result.draftKey=vault.draftKey(result.user.id)
        return send(res,200,result)
      }
      user=auth.principal(req)
      if(req.headers['x-bhumi-account']) check(req.headers['x-bhumi-account']===user.id,'Your session changed. Sign in again.',401)
      if(path==='/api/auth/audit'&&!post) {
        check(user.role==='Admin','An administrator account is required.',403)
        audit(user,'auth.audit')
        return send(res,200,{events:store.events()})
      }
      check(user.role!=='Admin','Administrators have no register access.',403)
      if(path==='/api/v1/surveyors'&&!post)return send(res,200,{staff:auth.surveyors(user)})
      if(!post&&path==='/api/v1/register/page'){
        const search=new URL(req.url,'http://localhost').searchParams
        const result=store.page(user,search,req.headers['if-none-match'])
        if(!search.has('cursor'))res.setHeader('ETag',result.tag)
        if(result.unchanged){res.statusCode=304;return res.end()}
        return send(res,200,result)
      }
      const body=post?await readJSON(req,5*1024*1024):undefined
      if(post) {
        const fresh=auth.principal(req)
        check(fresh.id===user.id,'Session changed. Reload before continuing.',401)
      }
      if(path==='/api/v1/export'&&post){
        check(['report.csv','report.print','boundary.geojson','survey.geojson'].includes(body.format),'Unsupported export.')
        check(Number.isInteger(body.count)&&body.count>=0,'Provide an export count.')
        audit(user,'export.'+body.format,{count:body.count})
        return send(res,200,{ok:true})
      }
      if(path==='/api/v1/preferences'){
        const owner=user.id
        if(!post){
          const row=db.prepare('SELECT data FROM prefs WHERE owner=?').get(owner)
          return send(res,200,row?store.open(row.data,'prefs:'+owner):{reports:[]})
        }
        check(Array.isArray(body.reports)&&body.reports.length<=50&&JSON.stringify(body).length<=65536,'Save up to 50 compact report views.')
        db.prepare('INSERT OR REPLACE INTO prefs VALUES (?,?)').run(owner,store.seal({reports:body.reports},'prefs:'+owner))
        return send(res,200,{ok:true})
      }
      if (path.startsWith('/api/v1/')&&!path.startsWith('/api/v1/register')){
        const data=await services.handle(user,path,body)
        if(path==='/api/v1/pull')check(auth.principal(req).id===user.id,'Session ended.',401)
        return send(res,200,data)
      }
      const route=/^\/api\/(?:v1\/)?register(?:\/([\w-]+)(?:\/files\/([\w-]+))?)?\/?$/.exec(path)
      check(route,'Unknown register route.',404)
      const [,id,fileId]=route
      if(!post&&!id){
        const tag=store.tag(user)
        res.setHeader('ETag',tag)
        if(req.headers['if-none-match']===tag){ res.statusCode=304;return res.end() }
        const projects=store.list(user,hosted)
        audit(user,'list',{count:projects.length,tag})
        return send(res,200,projects)
      }
      if(!post&&fileId){
        const file=store.file(user,store.read(user,id),fileId)
        await inspect(req,user,file.data,'download')
        audit(user,'download',{id:fileId},id)
        res.setHeader('Content-Type',file.mime)
        res.setHeader('Content-Disposition',"attachment; filename*=UTF-8''"+encodeURIComponent(file.name))
        return res.end(file.data)
      }
      if(post&&!fileId){
        if(body.file&&screen){
          checkAction(user.role,id?body.action:'submit')
          if(id)store.read(user,id)
          await inspect(req,user,decodeUpload(body.file).bytes,'upload')
        }
        return send(res,200,store.save(user,id,body,auth.surveyors))
      }
      throw new RegisterError(405,'Method not allowed.')
    } catch (error) {
      if(error instanceof RegisterError) {
        if(user && [403,404].includes(error.status)) audit(user,'access.denied',{status:error.status})
        return send(res,error.status,{error:error.message})
      }
      console.error('Register operation failed')
      return send(res,500,{error:'Unable to complete this request. Please retry or contact the administrator.'})
    }
  }
  middleware.close=()=>{services.close();store.close()}
  middleware.ready=()=>{
    try{return !!db.prepare('SELECT 1 FROM revision WHERE id=1').get()}
    catch{return false}
  }
  middleware.setupInfo=auth.setupInfo
  middleware.waitingBrowser=()=>!!db.prepare('SELECT 1 FROM auth_pairing WHERE expires>? LIMIT 1').get(Date.now())
  middleware.startWorker=services.startWorker
  middleware.approvePair=auth.approvePair
  middleware.bootstrap=(name,email)=>auth.bootstrap(name,email)
  return middleware
}
