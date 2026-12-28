import { useEffect, useState, type FormEvent } from 'react'
import {
  AlertCircle, ArrowUpRight, Bell, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight,
  FileCheck2, FileUp, Globe2, Landmark, Languages, Megaphone, RefreshCw, ShieldCheck, X
} from 'lucide-react'
import { complete, number, today } from './data'
import type { Project } from './model'
import { currentUser, requestJSON } from './session'
import { PrivacyHelp } from './PrivacyHelp'
import '@fontsource-variable/inter'
import './register.css'
import './Services.css'

type Props = {page: string; rows: Project[]; open: (id:string)=>void}
type Totals = {projects:number; proposed:number; acquired:number; possession:number}
type Snapshot = {totals:Totals|null; at:string|null; notice:string}
type Review = {tag:string; totals:Totals; published:Snapshot; noticeWithheld:boolean}
type Batch = {
  source:string; kind:'land'|'treasury'; asOf:string; at:string; batch:string
  count:number; matched:number; rejected:{row:number;reason:string}[]
}
type ExchangeData = {sources:string[]; batches:Batch[]; feeds?:string[]}
type Envelope = {source:string; payload:string; signature:string}
type Reminder = {id:string; project:string; at:string; due:string; role:string; delivery:string; event:string}

const api = '/api/v1/'
const message = (e:unknown)=>e instanceof Error ? e.message : 'Unable to load data. Please retry.'
const locale = (hi:boolean)=>hi?'hi-IN':'en-IN'
function dateFor(date:string, hi=false, time=false){
  return new Date(date).toLocaleString(locale(hi),{
    timeZone:'Asia/Kolkata', day:'numeric', month:'short', year:'numeric',
    ...(time ? {hour:'numeric', minute:'2-digit'} as const : {})
  }) + (time?' IST':'')
}
function Language({hi,change}:{hi:boolean;change:(next:boolean)=>void}){
  return <button type="button" className="bs-btn" lang={hi?'en':'hi'} onClick={()=>change(!hi)}>
    <Languages size={17}/>{hi?'English':'हिन्दी'}
  </button>
}
async function readService<T>(name:string):Promise<T>{
  if(name!=='public')return requestJSON<T>(api+name)
  const result=await fetch(api+'public',{credentials:'omit',cache:'no-store',redirect:'error'})
  if(!result.ok)throw Error('Unable to load the public bulletin.')
  return result.json()
}
function useData<T>(name:string){
  const [data,setData]=useState<T>()
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(true)
  const [revision,refresh]=useState(0)
  useEffect(()=>{
    let active=true
    readService<T>(name).then(result=>{if(active){setData(result);setError('')}})
      .catch(e=>{if(active)setError(message(e))})
      .finally(()=>{if(active)setLoading(false)})
    return ()=>{active=false}
  },[name,revision])
  useEffect(()=>{
    if(name!=='reminders')return
    const tick=()=>{if(!document.hidden&&navigator.onLine) refresh(n=>n+1)}
    const timer=window.setInterval(tick,60000)
    window.addEventListener('online',tick)
    return ()=>{window.clearInterval(timer);window.removeEventListener('online',tick)}
  },[name])
  return {data,error,loading,reload:()=>{setError('');setLoading(true);refresh(n=>n+1)}}
}
function Status({loading,error,reload,hi=false}:{loading:boolean;error:string;reload:()=>void;hi?:boolean}){
  if(loading)return <p className="sv-muted" role="status">{hi?'जानकारी लोड हो रही है…':'Loading records…'}</p>
  if(!error)return null
  return <div className="sv-warning" role="alert">
    <AlertCircle size={17}/><span>{hi?'जानकारी लोड नहीं हो सकी।':error}</span>
    <button type="button" onClick={reload} className="bs-btn">{hi?'पुनः प्रयास करें':'Retry'}</button>
  </div>
}
function Figures({totals,hi=false}:{totals:Totals;hi?:boolean}){
  const labels = hi?['परियोजनाएँ','प्रस्तावित भूमि','अधिग्रहीत भूमि','कब्ज़ा प्राप्त']:['Projects','Land proposed','Land acquired','In possession']
  return <dl className="sv-figures">{(['projects','proposed','acquired','possession'] as const).map((key,i)=>
    <div key={key}><dt>{labels[i]}</dt><dd>{number(totals[key],4)}{i>0&&<small>{hi?'हे.':'ha'}</small>}</dd></div>)}</dl>
}
function Bulletin({snapshot,hi=false,publicView=false}:{snapshot:Snapshot;hi?:boolean;publicView?:boolean}){
  const Heading=publicView?'h2':'h3'
  if(!snapshot.totals||!snapshot.at)return <p className="sv-blank">{hi?'अभी कोई बुलेटिन प्रकाशित नहीं हुआ है।':'No bulletin has been published yet.'}</p>
  return <div className="sv-stack">
    <p className="sv-muted">{hi?'प्रकाशित':'Published'} · {dateFor(snapshot.at,hi,true)}</p>
    <Figures totals={snapshot.totals} hi={hi}/>
    <p className="sv-muted">{hi?'क्षेत्रफल हेक्टेयर में है। अस्वीकृत प्रस्ताव शामिल नहीं हैं। अधिग्रहण की गणना अवार्ड जारी होने पर की जाती है।':
      'Areas are in hectares. Figures exclude rejected proposals. Acquisition is counted when an award is issued.'}</p>
    {snapshot.notice&&<div className="sv-notice"><Megaphone size={20}/><div>
      <Heading>{hi?'सार्वजनिक सूचना':'Public notice'}</Heading><p dir="auto">{snapshot.notice}</p>
    </div></div>}
  </div>
}

export function PublicBulletin(){
  const [hi,setHi]=useState(false)
  const source=useData<Snapshot>('public')
  const title=hi?'राष्ट्रीय भूमि अधिग्रहण बुलेटिन':'National land acquisition bulletin'
  useEffect(()=>{
    document.title=title+' · BhumiSetu'
    document.documentElement.lang=hi?'hi':'en'
    return ()=>{document.documentElement.lang='en'}
  },[title,hi])
  return <main className="bs sv sv-public" lang={hi?'hi':'en'}>
    <div className="sv-public-inner">
      <header className="sv-line">
        <div className="sv-logo"><img src="/favicon.svg" width="42" height="42" alt=""/>Bhumi<span>Setu</span></div>
        <Language hi={hi} change={setHi}/>
      </header>
      <div className="sv-intro">
        <span><Globe2 size={17}/>{hi?'सार्वजनिक जानकारी':'Public information'}</span>
        <h1>{title}</h1>
        <p>{hi?'राष्ट्रीय अधिकारी द्वारा जारी किए गए नवीनतम आँकड़े और सूचनाएँ।':'Latest figures and notices released by the national officer.'}</p>
      </div>
      <section className="bs-card sv-panel">
        <Status {...source} hi={hi}/>
        {source.data&&<Bulletin snapshot={source.data} hi={hi} publicView/>}
      </section>
      <footer className="sv-line"><span className="sv-inline"><Landmark size={18}/>{hi?'भूमि अधिग्रहण रजिस्टर':'Land acquisition register'}</span>
        <PrivacyHelp hindi={hi}/>
        <a href="/">{hi?'कर्मचारी साइन इन':'Staff sign-in'} <ArrowUpRight size={15}/></a></footer>
    </div>
  </main>
}

function Publication(){
  const source=useData<Review>('publication')
  const [notice,setNotice]=useState('')
  const [approved,approve]=useState(false)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [success,setSuccess]=useState('')
  const data=source.data
  const refresh=()=>{approve(false);setError('');setSuccess('');source.reload()}
  async function publish(e:FormEvent){
    e.preventDefault()
    if(!approved||!data||busy||source.loading||source.error)return
    setBusy(true);setError('');setSuccess('')
    try{
      const result=await requestJSON<Snapshot>(api+'publication',{tag:data.tag,notice,approved})
      setSuccess('Published '+dateFor(result.at!,false,true)+'.')
      setNotice('')
      source.reload()
    }catch(e){setError(message(e))}
    finally{approve(false);setBusy(false)}
  }
  return <div className="sv sv-stack">
    <section className="bs-card sv-panel">
      <div className="sv-line"><h2><Globe2 size={19}/>National totals for review</h2>
        <button className="bs-btn" onClick={refresh} disabled={source.loading||busy}><RefreshCw size={16}/>Refresh totals</button>
      </div>
      <p className="sv-muted">These figures cover all states and union territories. Workspace filters do not apply. Rejected proposals are excluded.</p>
      <Status {...source}/>
      {data&&<form className="sv-stack" onSubmit={publish}>
        <Figures totals={data.totals}/>
        <label className="sv-field">Public notice (optional)
          <textarea rows={4} value={notice} disabled={busy} maxLength={1000} aria-describedby="public-notice-guidance"
            onChange={e=>{setNotice(e.target.value);approve(false);setSuccess('');setError('')}}
            placeholder="Enter only text approved for public release."/>
          <small>{number(notice.length)} / 1,000 · A blank notice clears the previous notice.</small>
        </label>
        <p id="public-notice-guidance" className="sv-muted">Keep names, contact details, account numbers, case references, coordinates and links out of this notice. Check that small totals cannot identify a family. Automated checks can miss personal information.</p>
        <label className="sv-check"><input type="checkbox" checked={approved} required disabled={busy||!data.totals.projects}
          onChange={e=>approve(e.target.checked)}/>
          I have reviewed these figures and removed personal details. I approve replacing the public bulletin with this release.
        </label>
        {error&&<p role="alert" className="sv-warning">{error}</p>}
        {success&&<p role="status" className="sv-ok"><CheckCircle2 size={16}/>{success}</p>}
        <div className="sv-line">
          <p className="sv-muted">{data.totals.projects?'Anyone with the public link can read the bulletin.':'At least one eligible proposal is needed.'}</p>
          <button type="submit" className="bs-btn bs-primary" disabled={!approved||!data.totals.projects||busy||source.loading||!!source.error}>
            <Megaphone size={16}/>{busy?'Publishing…':'Publish bulletin'}
          </button>
        </div>
      </form>}
    </section>
    <section className="bs-card sv-panel">
      <div className="sv-line"><h2>Current public bulletin</h2>
        <a className="bs-btn" href="/?public=1" target="_blank" rel="noopener">Open public page <ArrowUpRight size={16}/></a>
      </div>
      {data?.noticeWithheld&&<p role="status" className="sv-warning">Part of the previous bulletin was withheld for privacy. Review the figures and publish a new release.</p>}
      {data&&<Bulletin snapshot={data.published}/>}
    </section>
  </div>
}

type Prepared = {fileName:string; envelope:Envelope; asOf:string; batch:string; count:number}
async function prepare(file:File,sources:string[],land:boolean):Promise<Prepared>{
  if(!file.size||file.size>5*1024*1024)throw Error('Choose a non-empty signed JSON file up to 5 MiB.')
  let envelope:Envelope
  let data
  try{
    const raw=JSON.parse(await file.text())
    if(!raw || !['source','payload','signature'].every(k=>typeof raw[k]==='string'&&raw[k].length))throw Error()
    envelope={source:raw.source,payload:raw.payload,signature:raw.signature}
    data=JSON.parse(envelope.payload)
  }catch{throw Error('Expected a JSON envelope with source, payload and signature strings.')}
  const user=currentUser()
  if(!sources.includes(envelope.source)||data?.source!==envelope.source||
    data.kind!==(land?'land':'treasury')||data.state!==user?.state||data.district!==user?.district){
    throw Error('Select a file from an approved source for this district and role.')
  }
  if(data.version!==1||typeof data.asOf!=='string'||!/^\d{4}-\d\d-\d\d$/.test(data.asOf)||
    !Number.isFinite(Date.parse(data.asOf))||new Date(data.asOf).toISOString().slice(0,10)!==data.asOf||data.asOf>today()||
    typeof data.batch!=='string'||!data.batch.trim()||data.batch.length>120||
    !Array.isArray(data.rows)||!data.rows.length||data.rows.length>200)throw Error('Invalid batch. Check the date, version and row count.')
  return {fileName:file.name,envelope,asOf:data.asOf,batch:data.batch,count:data.rows.length}
}
function BatchDetails({batch:b,land}:{batch:Batch;land:boolean}){
  return <details className="sv-batch">
    <summary><span className="sv-truncate"><b>{b.batch}</b><small>{b.source} · {dateFor(b.asOf)}</small></span>
      <span className={'sv-tag'+(b.rejected.length?' sv-late':'')}>{b.matched} / {b.count} {land?'imported':'matched'}</span>
      <ChevronRight size={17}/>
    </summary>
    <div><p className="sv-muted">Processed {dateFor(b.at,false,true)} · {b.rejected.length} rejected</p>
      {b.rejected.length>0&&<ul>{b.rejected.map(r=><li key={r.row}><b>Row {r.row}</b><span>{r.reason}</span></li>)}</ul>}
    </div>
  </details>
}

function Exchange(){
  const user=currentUser()
  const land=user?.role==='Collector'
  const source=useData<ExchangeData>('exchange')
  const [prepared,setPrepared]=useState<Prepared>()
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState('')
  const [receipt,setReceipt]=useState<Batch>()
  const sources=source.data?.sources??[]
  const batches=source.data?.batches??[]
  async function fetchSource(name:string){
    setBusy(true);setError('');setPrepared(undefined);setReceipt(undefined)
    try{
      const batch=await requestJSON<Envelope>(api+'pull',{source:name})
      await choose(new File([JSON.stringify(batch)],name+'.json',{type:'application/json'}))
    }catch(e){setError(message(e))}
    finally{setBusy(false)}
  }
  async function choose(file:File){
    setPrepared(undefined);setError('');setReceipt(undefined);setBusy(true)
    try{setPrepared(await prepare(file,sources,land))}
    catch(e){setError(message(e))}
    finally{setBusy(false)}
  }
  async function apply(){
    if(!prepared||busy)return
    setBusy(true);setError('')
    try{
      const result=await requestJSON<Batch>(api+'exchange',prepared.envelope)
      setReceipt(result);setPrepared(undefined)
      source.reload()
    }catch(e){setError(message(e))}
    finally{setBusy(false)}
  }
  return <div className="sv sv-grid">
    <section className="bs-card sv-panel">
      <div className="sv-line">
        <h2><ShieldCheck size={20}/>{land?'Cadastral revisions':'Treasury reconciliation'}</h2>
        <span className="sv-tag">{user?.district} · {user?.state}</span>
      </div>
      <p className="sv-muted">{land?'Verified revisions replace older parcel boundaries on eligible cases. Survey observations and recorded areas stay unchanged.':
        'Match signed treasury records against the payment ledger. This check leaves balances unchanged and cannot transfer funds.'}</p>
      <Status {...source}/>
      {source.data&&sources.length===0&&<div className="sv-blank">
        <FileCheck2 size={26}/><strong>No trusted source configured</strong>
        <p>Ask the server operator to register the source and its signing public key for your district.</p>
      </div>}
      {!!sources.length&&<>
        <div className="sv-source"><b>Approved sources</b>
          {sources.map(s=>{
            const latest=batches.filter(b=>b.source===s&&b.matched>0).map(b=>b.asOf).sort().at(-1)
            const age=latest?(Date.parse(today())-Date.parse(latest))/86400000:null
            return <div key={s}>
              <div className="sv-line"><span>{s}</span>
                <small>{latest?'Latest match · '+dateFor(latest):'No match in recent batches'}</small>
              </div>
              {source.data?.feeds?.includes(s)&&<button className="bs-btn" disabled={busy||!!prepared} onClick={()=>fetchSource(s)}><RefreshCw size={15}/>Fetch signed batch</button>}
              {age!==null&&age>0&&<div className="sv-freshness"><AlertCircle size={14}/>
                Source data is {age} {age===1?'day':'days'} old. Check for newer records before acting.
              </div>}
            </div>
          })}
        </div>
        {!prepared?<label className="sv-file"><FileUp size={25}/>Choose signed JSON file
          <small>Up to 5 MiB · 1–200 rows</small>
          <input type="file" accept=".json,application/json" disabled={busy||source.loading}
            onChange={e=>{const file=e.target.files?.[0];if(file)void choose(file);e.target.value=''}}/>
        </label>:<div className="sv-source">
          <div className="sv-line"><b>{prepared.fileName}</b>
            <button className="bs-icon" aria-label="Remove file" disabled={busy} onClick={()=>{setPrepared(undefined);setError('')}}><X size={16}/></button></div>
          <p>Batch {prepared.batch} · {prepared.count} rows</p>
          <p className="sv-muted">{prepared.envelope.source} · {dateFor(prepared.asOf)}</p>
          <p className="sv-muted">{land?'The server will verify the signature and apply each matching revision. It will report rejected rows separately.':'The server will verify the signature and save a reconciliation report.'}</p>
          <button className="bs-btn bs-primary" disabled={busy} onClick={apply}>
            <FileCheck2 size={16}/>{busy?'Checking…':land?'Verify and apply revisions':'Verify and reconcile'}
          </button>
        </div>}
      </>}
      {error&&<p role="alert" className="sv-warning">{error}</p>}
      {receipt&&<div className="sv-ok" role="status"><CheckCircle2 size={17}/>
        <p>Batch {receipt.batch} · {receipt.matched} {land?'imported':'matched'} · {receipt.rejected.length} rejected</p>
      </div>}
      <details className="sv-guide"><summary>Signed file requirements</summary>
        <p>Use a UTF-8 JSON envelope with <code>source</code>, <code>payload</code> and <code>signature</code> strings. The Ed25519 signature must cover the exact payload string and use Base64 encoding.</p>
        <p>The payload must include version 1, source, kind ({land?'land':'treasury'}), state, district, batch, asOf (YYYY-MM-DD) and rows. Each row needs projectId, parcelId, {land?'village, survey, area, ulpin where assigned, and ring with WGS84 longitude and latitude pairs.':'treasuryRef, action, recipient, amount, occurredOn and priorRef when applicable.'}</p>
      </details>
    </section>
    <section className="bs-card sv-panel">
      <div className="sv-line">
        <h2><FileCheck2 size={20}/>Recent batches</h2>
        <button className="bs-icon" onClick={source.reload} disabled={source.loading||busy} aria-label="Refresh batches"><RefreshCw size={16}/></button>
      </div>
      <p className="sv-muted">Latest 30 district batches. Open a batch to review rejected rows.</p>
      {source.data&&!batches.length&&<p className="sv-blank">No records have been exchanged yet.</p>}
      <div className="sv-scroll">{batches.map(b=><BatchDetails key={JSON.stringify([b.source,b.batch])} batch={b} land={land}/>)}</div>
    </section>
  </div>
}

const terms:Record<string,[string,string]>={
  State:['State officer','राज्य अधिकारी'], Agency:['Agency','एजेंसी'], Collector:['Collector','कलेक्टर'],
  escalation:['Escalation','उच्चाधिकारी को भेजा गया'], due:['Due today','आज अंतिम तिथि'], reminder:['Reminder','अनुस्मारक'],
  'In app':['In app','ऐप में'], Superseded:['Superseded','अप्रचलित'], 'Gateway accepted':['Gateway accepted','गेटवे ने स्वीकार किया'],
  Failed:['Failed','विफल'], 'Retry pending':['Retry pending','पुनः प्रयास बाकी है'], Queued:['Queued','कतार में']
}
const dayOf=(p:Project)=>p.correctionDue||p.due
const shift=(month:string,delta:number)=>{
  const d=new Date(month+'-01')
  d.setUTCMonth(d.getUTCMonth()+delta)
  return d.toISOString().slice(0,7)
}
function DeadlineCalendar({rows,open}:Pick<Props,'rows'|'open'>){
  const [hi,setHi]=useState(false)
  const now=today()
  const [month,setMonth]=useState(()=>now.slice(0,7))
  const [selected,select]=useState('')
  const [overdue,showOverdue]=useState(false)
  const [escalations,onlyEscalations]=useState(false)
  const source=useData<{items:Reminder[]}>('reminders')
  const translate=(key:string)=>terms[key]?.[hi?1:0]??key
  const active=rows.filter(p=>!complete(p)).sort((a,b)=>dayOf(a).localeCompare(dayOf(b)))
  const late=active.filter(p=>dayOf(p)<now)
  const inMonth=active.filter(p=>dayOf(p).startsWith(month))
  const tasks=overdue?late:selected?inMonth.filter(p=>dayOf(p)===selected):inMonth
  const counts=new Map<string,number>()
  for(const p of inMonth)counts.set(dayOf(p),(counts.get(dayOf(p))||0)+1)
  const start=new Date(month+'-01')
  const heading=start.toLocaleDateString(locale(hi),{month:'long',year:'numeric',timeZone:'UTC'})
  const startIndex=(start.getUTCDay()+6)%7
  const days=new Date(Date.parse(shift(month,1)+'-01')-86400000).getUTCDate()
  const weekdays=hi?['सोम','मंगल','बुध','गुरु','शुक्र','शनि','रवि']:['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
  const byId=new Map(rows.map(p=>[p.id,p]))
  const events=source.data?.items.filter(item=>byId.has(item.project)&&(!escalations||item.event==='escalation'))??[]
  const navigate=(value:string)=>{setMonth(value);select('');showOverdue(false)}
  return <div className="sv sv-stack" lang={hi?'hi':'en'}>
    <div className="sv-grid">
      <section className="bs-card sv-panel">
        <div className="sv-line"><h2><CalendarDays size={18}/>{heading}</h2>
          <div className="sv-inline">
            <button className="bs-icon" onClick={()=>navigate(shift(month,-1))} aria-label={hi?'पिछला महीना':'Previous month'}><ChevronLeft size={17}/></button>
            <button className="bs-btn" onClick={()=>{navigate(now.slice(0,7));select(now)}}>{hi?'आज':'Today'}</button>
            <button className="bs-icon" onClick={()=>navigate(shift(month,1))} aria-label={hi?'अगला महीना':'Next month'}><ChevronRight size={17}/></button>
          </div>
        </div>
        <div className="sv-calendar">
          {weekdays.map(day=><b key={day}>{day}</b>)}
          {Array.from({length:startIndex},(_,i)=><span key={'pad'+i}/>)}
          {Array.from({length:days},(_,i)=>{
            const date=month+'-'+String(i+1).padStart(2,'0')
            const count=counts.get(date)
            return <button key={date} type="button" aria-pressed={selected===date&&!overdue} aria-current={date===now?'date':undefined}
              aria-label={dateFor(date,hi)+' · '+(count||0)+(hi?' समय सीमाएँ':' deadlines')}
              onClick={()=>{select(selected===date?'':date);showOverdue(false)}}>
              {i+1}{count&&<small className={date<now?'sv-late':''}>{count}</small>}
            </button>
          })}
        </div>
        <div className="sv-line"><span className="sv-muted">{hi?'तारीख चुनकर संबंधित परियोजनाएँ देखें।':'Select a day to see its projects.'}</span><Language hi={hi} change={setHi}/></div>
      </section>
      <section className="bs-card sv-panel">
        <div className="sv-line">
          <h2>{hi?'समय सीमाएँ':'Deadlines'}</h2>
          <div className="bs-segments">
            <button aria-pressed={!overdue&&!selected} onClick={()=>navigate(month)}>{hi?'महीना':'Month'} · {inMonth.length}</button>
            <button aria-pressed={overdue} onClick={()=>{showOverdue(true);select('')}}>{hi?'विलंबित':'Overdue'} · {late.length}</button>
          </div>
        </div>
        <p className="sv-muted" aria-live="polite">{overdue?(hi?'सभी विलंबित परियोजनाएँ':'Overdue across all months'):selected?dateFor(selected,hi):heading} · {tasks.length} {hi?'परियोजनाएँ':'projects'}</p>
        {!tasks.length&&<p className="sv-blank">{hi?'कोई समय सीमा नहीं है।':'No open deadlines in this selection.'}</p>}
        <div className="sv-scroll">{tasks.map(p=><button key={p.id} className="sv-item" onClick={()=>open(p.id)}>
          <span><b>{p.name}</b><small>{p.district} · {p.correctionDue?(hi?'सुधार':'Correction'):(hi?'लक्ष्य तिथि':'Target date')}</small>
            {p.originalDue&&p.originalDue!==p.due&&<small>{hi?'मूल तिथि':'Original target'} · {dateFor(p.originalDue,hi)}</small>}</span>
          <time className={'sv-tag'+(dayOf(p)<now?' sv-late':'')} dateTime={dayOf(p)}>{dateFor(dayOf(p),hi)}</time>
          <ChevronRight size={16}/>
        </button>)}</div>
      </section>
    </div>
    <section className="bs-card sv-panel">
      <div className="sv-line"><h2><Bell size={18}/>{hi?'अनुस्मारक और विलंब का इतिहास':'Reminders and escalations'}</h2>
        <div className="sv-inline">
          <label className="sv-check"><input checked={escalations} type="checkbox" onChange={e=>onlyEscalations(e.target.checked)}/>
            {hi?'केवल विलंब':'Escalations only'}</label>
          <button className="bs-icon" disabled={source.loading} onClick={source.reload} aria-label={hi?'इतिहास ताज़ा करें':'Refresh history'}><RefreshCw size={16}/></button>
        </div>
      </div>
      <p className="sv-muted">{hi?'आपके कार्यक्षेत्र की हाल की 250 प्रविष्टियों में से चयनित परियोजनाएँ।':'Projects in this view from the latest 250 entries in your jurisdiction.'}</p>
      <Status {...source} hi={hi}/>
      {!source.loading&&!source.error&&!events.length&&<p className="sv-blank">{hi?'कोई प्रविष्टि नहीं है।':'No matching reminders.'}</p>}
      <div className="sv-scroll">{events.map(r=><button key={r.id} className="sv-item sv-event" onClick={()=>open(r.project)}>
        <span><b>{byId.get(r.project)?.name}</b><small>{dateFor(r.at,hi,true)}</small></span>
        <span>{translate(r.event)} · {translate(r.role)}<small>{hi?'अंतिम तिथि':'Due'} {dateFor(r.due,hi)}</small></span>
        <span className={'sv-tag'+(r.delivery==='Failed'?' sv-late':'')}>{translate(r.delivery)}</span>
        <ChevronRight size={16}/>
      </button>)}</div>
    </section>
  </div>
}

export function Services({page,rows,open}:Props){
  const role=currentUser()?.role
  if(page==='calendar'&&role&&role!=='Admin')return <DeadlineCalendar rows={rows} open={open}/>
  if(page==='publication'&&role==='National')return <Publication/>
  if(page==='exchange'&&(role==='Collector'||role==='Finance'))return <Exchange/>
  return <p className="bs-empty">This service is unavailable for your role.</p>
}
