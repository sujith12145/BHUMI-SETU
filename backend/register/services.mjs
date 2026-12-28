import {createPublicKey,verify} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {check} from './workflow.mjs'
import {scopeSQL} from './permissions.mjs'
import {simpleRing} from '../../src/register/ring.mjs'

const day=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
const dueOf=p=>p.correctionDue||p.due
const active=p=>!['Rejected','Closed'].includes(p.stage)
const timestamp=()=>new Date().toISOString()
const roles={land:'Collector',treasury:'Finance'}

// Catch common accidental disclosures before storage and on older snapshots.
// Reviewers must still check names, contextual clues and small-group totals.
function noticeAllowed(value) {
  if(typeof value!=='string'||value.length>1000)return false
  const text=value.normalize('NFKC').replace(/\p{Cf}/gu,'')
  return ![
    /@|https?:\/\/|www\.|otpauth:\/\//iu,
    /(?:\p{Nd}[\s().+\p{Pd}]*){8}\p{Nd}/u, // phone, Aadhaar, bank or other long number
    /\b(?:[a-z]{5}\d{4}[a-z]|[a-z]{4}0[a-z\d]{6}|[a-z]{3}\d{7})\b/i, // PAN, IFSC, voter ID
    /\b(?:la-\d{4}-[a-z\d]+|(?:family|recipient|f|r)-\d+|[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12})\b/i,
    /\b(?:aadhaa?r|ulpin|ifsc|a\/c|account\s*(?:no\.?|number)|treasury\s*ref(?:erence)?)\s*[:#-]?\s*[a-z-]*\p{Nd}/iu,
    /\b(?=[a-z\d]{14}\b)(?=[a-z]*\d)[a-z\d]+\b/i, // alphanumeric parcel number
    /\p{Nd}{1,3}\.\p{Nd}{3,}\s*°?\s*[ns]?\s*[,;/ ]\s*[-+]?\p{Nd}{1,3}\.\p{Nd}{3,}/iu,
    /[a-z\d_-]{40,}/i, // long invitation codes, tokens or keys
  ].some(pattern=>pattern.test(text))
}

function validEndpoint(value){
  if(typeof value!=='string'||!URL.canParse(value))return false
  const target=new URL(value)
  return target.protocol==='https:'&&!target.username&&!target.password&&!target.hash
}

function loadTrust(path) {
  const sources=path?JSON.parse(readFileSync(path,'utf8')):[]
  return sources.map(s=>{
    const key=createPublicKey(s.publicKey)
    check(key.asymmetricKeyType==='ed25519' && Object.hasOwn(roles,s.kind) && s.name && s.state && s.district,'Invalid exchange source.')
    if(s.endpoint){
      check(validEndpoint(s.endpoint)&&s.tokenFile,'Invalid exchange endpoint.')
      const token=readFileSync(s.tokenFile,'utf8').trim()
      check(token&& !/[\r\n]/.test(token),'Invalid exchange credential.')
      return {...s,key,token}
    }
    return {...s,key}
  })
}
export function createServices(store,options={}) {
  const {db,seal,open,audit,vault}=store
  const sources=loadTrust(options.trustFile)
  const gateway=options.alertGateway
  if(gateway && (!validEndpoint(gateway.url)||typeof gateway.token!=='string'||!gateway.token.trim()||/[\r\n]/.test(gateway.token)))
    throw Error('A reminder gateway needs a valid HTTPS endpoint and a secret.')
  db.exec(`
    CREATE TABLE IF NOT EXISTS exchanges(id TEXT PRIMARY KEY,scope TEXT NOT NULL,data TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS disclosures(id INTEGER PRIMARY KEY CHECK(id=1),data TEXT NOT NULL);
  `)
  function publicationSnapshot(){
    const row=db.prepare('SELECT data FROM disclosures').get()
    const empty={at:null,totals:null,notice:''}
    if(!row)return {published:empty,noticeWithheld:false}
    const {at,totals,notice}=open(row.data,'disclosure')??{}
    // Publish only the approved four metrics. Never spread a stored object
    // onto the anonymous response, even when the current writer is stricter.
    if(typeof at!=='string'||!Number.isFinite(Date.parse(at))||new Date(at).toISOString()!==at||
      !Number.isSafeInteger(totals?.projects)||totals.projects<=0||
      ![totals.proposed,totals.acquired,totals.possession].every(n=>Number.isFinite(n)&&n>=0))
      return {published:empty,noticeWithheld:true}
    const {projects,proposed,acquired,possession}=totals
    const noticeWithheld=!noticeAllowed(notice)
    return {published:{at,totals:{projects,proposed,acquired,possession},notice:noticeWithheld?'':notice},noticeWithheld}
  }
  const published=()=>publicationSnapshot().published
  function publish(user,body) {
    check(user.role==='National' && body.approved===true,'National approval required.',403)
    check(typeof body.notice==='string'&&body.notice.length<=1000,'Use up to 1,000 characters.')
    check(noticeAllowed(body.notice),'Remove contact details, links, identifiers, codes, numbers with nine or more digits and coordinates before publishing.',422)
    return store.tx(()=>{
      check(body.tag===store.tag(user),'The register changed. Review the totals again.',409)
      const data={...preview(user).totals}
      check(data.projects>0,'There are no figures to publish.')
      const snapshot={at:timestamp(),totals:data,notice:body.notice.trim()}
      db.prepare('INSERT OR REPLACE INTO disclosures VALUES(1,?)').run(seal(snapshot,'disclosure'))
      audit(user,'publish',snapshot)
      return snapshot
    })
  }
  let recentPreview
  function preview(user) {
    check(user.role==='National','National officer required.',403)
    const tag=store.tag(user)
    if(recentPreview?.tag===tag)return recentPreview
    const totals={projects:0,proposed:0,acquired:0,possession:0}
    for(const row of db.prepare('SELECT id,data FROM projects ORDER BY rowid DESC').iterate()) {
      const p=open(row.data,'case:'+row.id)
      if(p.stage==='Rejected')continue
      totals.projects++
      for(const t of p.parcels) {
        totals.proposed+=t.area
        if(t.awardedAt) totals.acquired+=t.area
        if(t.possessedAt) totals.possession+=t.area
      }
    }
    for(const k in totals)totals[k]=Number(totals[k].toFixed(4))
    recentPreview={tag,totals}
    return recentPreview
  }
  const scope=u=>vault.index(JSON.stringify(['exchange',u.role,u.state,u.district]))
  function verified(user,body) {
    const source=sources.find(s=>s.name===body.source&&s.state===user.state&&s.district===user.district&&roles[s.kind]===user.role)
    check(source,'No trusted source for this account and jurisdiction.',403)
    check(typeof body.payload==='string'&&typeof body.signature==='string','Provide the signed payload and signature.')
    check(verify(null,Buffer.from(body.payload),source.key,Buffer.from(body.signature,'base64')),'Cannot verify the source signature.',422)
    let data
    try {data=JSON.parse(body.payload)} catch {check(false,'Invalid source JSON.')}
    check(data&&data.source===source.name&&data.kind===source.kind&&data.state===user.state&&data.district===user.district&&
      data.version===1&&typeof data.batch==='string'&&data.batch.trim()&&data.batch.length<=120&&
      typeof data.asOf==='string'&&/^\d{4}-\d\d-\d\d$/.test(data.asOf)&&Number.isFinite(Date.parse(data.asOf))&&
      new Date(data.asOf).toISOString().slice(0,10)===data.asOf&&data.asOf<=day()&&
      Array.isArray(data.rows)&&data.rows.length>=1&&data.rows.length<=200,'Invalid batch or jurisdiction. Expected 1–200 rows.')
    return {source,data}
  }
  async function pull(user,name) {
    const source=sources.find(s=>s.name===name&&s.state===user.state&&s.district===user.district&&roles[s.kind]===user.role)
    check(source?.endpoint,'This source has no approved online connection.',403)
    audit(user,'exchange.request',{source:name})
    let raw
    try{
      const response=await (options.fetchFeed||fetch)(source.endpoint,{
        redirect:'error',signal:AbortSignal.timeout(12000),
        headers:{accept:'application/json',authorization:'Bearer '+source.token}})
      if(!response.ok||!response.body)throw Error('Source unavailable')
      const chunks=[]
      let total=0
      for await(const chunk of response.body){
        total+=chunk.length
        if(total>5*1024*1024)throw Error('Batch too large')
        chunks.push(chunk)
      }
      raw=JSON.parse(Buffer.concat(chunks).toString('utf8'))
    }catch{audit(user,'exchange.unavailable',{source:name});check(false,'The source is unavailable or returned an invalid batch. No changes were applied.',502)}
    check(raw?.source===name,'The response source does not match.',422)
    const envelope={source:name,payload:raw.payload,signature:raw.signature}
    verified(user,envelope)
    return envelope
  }
  function exchange(user,body) {
    const {source,data}=verified(user,body)
    const id=vault.index(JSON.stringify([scope(user),source.name,data.batch]))
    return store.tx(()=>{
      const prior=db.prepare('SELECT data FROM exchanges WHERE id=?').get(id)
      const fingerprint=vault.index(body.payload)
      if(prior){
        const saved=open(prior.data,'exchange:'+id)
        check(fingerprint===saved.fingerprint,'This batch ID has already been used.',409)
        return saved.result
      }
      const seen=new Set()
      const rejected=[]
      for(const [i,r] of data.rows.entries()){
        let problem=''
        try {
          check(typeof r?.projectId==='string'&&typeof r.parcelId==='string','Missing project or parcel reference.')
          const p=store.read(user,r.projectId)
          const t=p.parcels.find(x=>x.id===r.parcelId)
          check(t,'Parcel not found.')
          const rowId=source.kind==='land'?t.id:r.treasuryRef
          check(!seen.has(rowId),'Duplicate reference.')
          if(source.kind==='land'){
            check(t.survey===r.survey && t.village===r.village && t.area===r.area && (t.ulpin||'')===(r.ulpin||''),'Cadastral details differ from the case.')
            check(p.stage==='Approved'&&t.step!=='Complete'&&!t.hold,'Parcel is not open for a boundary revision.')
            check(!t.boundary||t.boundary.asOf<data.asOf,'A same-day or newer revision exists.')
            check(simpleRing(r.ring),'Invalid WGS84 boundary.')
            t.boundary={ring:r.ring,source:data.source,asOf:data.asOf,batch:data.batch}
            p.version++;p.updated=timestamp()
            p.history.unshift({actor:user.role,userName:user.name,userId:user.id,action:'upload',parcelId:t.id,at:p.updated,note:'Verified cadastral revision · '+data.source+' · '+data.asOf,ruleVersion:p.ruleVersion})
            store.write(p)
          } else {
            const match=t.transactions?.find(x=>x.treasuryRef===r.treasuryRef)
            check(match&&['action','recipient','amount','occurredOn'].every(k=>r[k]===match[k])&&(r.priorRef||'')===(match.priorRef||''),'Treasury entry missing or inconsistent.')
          }
          seen.add(rowId)
        }catch(e){if(!e.status)throw e;problem=e.message}
        if(problem)rejected.push({row:i+1,reason:problem})
      }
      const result={batch:data.batch,at:timestamp(),source:data.source,kind:data.kind,asOf:data.asOf,count:data.rows.length,matched:data.rows.length-rejected.length,rejected}
      db.prepare('INSERT INTO exchanges VALUES(?,?,?)').run(id,scope(user),seal({fingerprint,result,body},'exchange:'+id))
      audit(user,'exchange.'+data.kind,{id,matched:result.matched,count:result.count})
      return result
    })
  }
  // Rescan all deadlines on startup and when the calendar date changes in
  // India. Between those scans only newly written cases need inspection.
  let lastDay,lastChange
  function schedule(){
    const now=day()
    const head=db.prepare('SELECT coalesce(max(seq),0) AS n FROM latest_change').get().n
    if(now===lastDay&&head===lastChange)return
    const rows=now===lastDay&&head>lastChange
      ?db.prepare('SELECT p.id,p.data FROM latest_change c JOIN projects p ON p.id=c.project WHERE c.seq>?').iterate(lastChange)
      :db.prepare('SELECT id,data FROM projects').iterate()
    const deadline=new Date(Date.parse(now)+7*86400000).toISOString().slice(0,10)
    const insert=db.prepare('INSERT OR IGNORE INTO reminders(id,project,data) VALUES (?,?,?)')
    for(const row of rows){
      const p=open(row.data,'case:'+row.id)
      const due=dueOf(p)
      if(!active(p)||due>deadline)continue
      const event=due<now?'escalation':due===now?'due':'reminder'
      const id=vault.index('alert:'+p.id+':'+due+':'+event)
      const record={id,event,at:timestamp(),project:p.id,due,role:event==='escalation'?'State':p.correctionDue?'Agency':'Collector'}
      if(insert.run(id,p.id,seal(record,'alert:'+id)).changes) audit(null,'deadline.'+event,{id,due},p.id)
    }
    lastDay=now
    lastChange=head
  }
  let running=false,closed=false
  async function deliver(){
    if(running||closed)return
    running=true
    try{
      schedule()
      if(!gateway)return
      const rows=db.prepare('SELECT * FROM reminders WHERE sent IS NULL AND attempts<6 AND nextTry<=? ORDER BY rowid LIMIT 10').all(Date.now())
      for(const row of rows){
        if(closed)break
        const message=open(row.data,'alert:'+row.id)
        const p=open(db.prepare('SELECT data FROM projects WHERE id=?').get(row.project).data,'case:'+row.project)
        if(!active(p)||dueOf(p)!==message.due||(message.event==='reminder'&&message.due<=day())||(message.event==='due'&&message.due<day())) {
          db.prepare('UPDATE reminders SET sent=-1 WHERE id=?').run(row.id)
          continue
        }
        let ok=false
        try {
          const r=await fetch(gateway.url,{method:'POST',redirect:'error',signal:AbortSignal.timeout(4500),
            headers:{'Content-Type':'application/json','Authorization':'Bearer '+gateway.token,'Idempotency-Key':row.id},
            body:JSON.stringify({event:message.event,role:message.role,state:p.state,district:p.district,
              message:'There is a deadline update in BhumiSetu. Sign in to review your tasks.'})})
          ok=r.ok
          await r.body?.cancel()
        }catch{ /* retry transient failures without logging payload or secrets */ }
        if(closed)break
        db.prepare('UPDATE reminders SET attempts=attempts+1,nextTry=?,sent=? WHERE id=?')
          .run(Date.now()+60000*(2**row.attempts),ok?Date.now():null,row.id)
        audit(null,ok?'gateway.accepted':'gateway.failed',{attempt:row.attempts+1},row.project)
      }
    }catch(e){console.error('Deadline worker failed',e.name)}
    finally {running=false}
  }
  let timer
  function startWorker(){
    if(timer||closed)return
    timer=setInterval(deliver,60000)
    timer.unref()
    void deliver()
  }
  if(options.worker)startWorker()
  function handle(user,path,body){
    if(path==='/api/v1/publication'){
      check(user.role==='National','National officer required.',403)
      if(body)return publish(user,body)
      audit(user,'publication.review')
      return {...preview(user),...publicationSnapshot()}
    }
    if(path==='/api/v1/pull'&&body)return pull(user,body.source)
    if(path==='/api/v1/exchange'){
      check(['Collector','Finance'].includes(user.role),'District exchange access required.',403)
      if(body)return exchange(user,body)
      const permitted=sources.filter(s=>s.state===user.state&&s.district===user.district&&roles[s.kind]===user.role).map(s=>s.name)
      const batches=db.prepare('SELECT id,data FROM exchanges WHERE scope=? ORDER BY rowid DESC LIMIT 30').all(scope(user)).map(r=>open(r.data,'exchange:'+r.id).result)
      audit(user,'exchange.review',{count:batches.length})
      const feeds=sources.filter(s=>s.endpoint&&s.state===user.state&&s.district===user.district&&roles[s.kind]===user.role).map(s=>s.name)
      return {sources:permitted,batches,feeds}
    }
    if(path==='/api/v1/reminders'&&!body){
      schedule()
      const [filter,...params]=scopeSQL(vault,user)
      const rows=db.prepare('SELECT r.* FROM reminders r JOIN projects p ON p.id=r.project WHERE '+filter+
        ' ORDER BY r.rowid DESC LIMIT 250').all(...params)
      const items=rows.map(r=>({...open(r.data,'alert:'+r.id),delivery:!gateway?'In app':r.sent===-1?'Superseded':r.sent?'Gateway accepted':r.attempts===6?'Failed':r.attempts?'Retry pending':'Queued'}))
      audit(user,'deadlines.read',{count:items.length})
      return {items}
    }
    check(false,'Unknown service.',404)
  }
  return {published,handle,startWorker,close(){closed=true;clearInterval(timer)}}
}
