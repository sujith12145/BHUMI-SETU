import { useState, useRef, useEffect, useMemo, useCallback, type FormEvent } from 'react'
import {
  LayoutGrid, FolderKanban, MapPinned, ClipboardCheck, Wallet, UsersRound, Files, MapPinCheck, ChartNoAxesCombined,
  ScrollText, ChevronDown, Bell, Search, Menu, X, Plus, PanelLeft, SlidersHorizontal, Check, ChevronRight, CircleHelp,
  ArrowUpRight, Layers3, Landmark, RefreshCw, AlertCircle, WifiOff, FileDown, ArrowLeft, Settings2, ListChecks
} from 'lucide-react'
import type {Actor, CaseProps, Project, Command, NewProject} from './model'
import {actors, states, sectors, warnings, dueDays, today} from './data'
import {loadRegister, postChange} from './api'
import {CaseDetail, NewProposal} from './CaseWorkspace'
import {Overview, Portfolio, type Navigation} from './Overview'
import {Operations} from './Operations'
import '@fontsource-variable/inter'
import './register.css'
import { CalendarDays, ArrowLeftRight, Megaphone, LogOut } from 'lucide-react'
import { currentUser, isDemo } from './session'
import { Services } from './Services'
import { WorkQueue, WorkSummary } from './WorkQueue'
import { workItems, emptyFilter, responsibilities } from './work'

const nav = [
  {group:'Workspace',items:[['overview','Overview',LayoutGrid],['work','My work',ListChecks],['projects','Projects',FolderKanban],['map','Land map',MapPinned],['approvals','Approvals',ClipboardCheck]]},
  {group:'Operations',items:[['finance','Compensation',Wallet],['families','Rehabilitation',UsersRound],['field','Field surveys',MapPinCheck],['documents','Documents',Files]]},
  {group:'Insights',items:[['reports','Reports',ChartNoAxesCombined],['history','Audit log',ScrollText],['calendar','Deadlines',CalendarDays],['exchange','Data exchange',ArrowLeftRight],['publication','Public bulletin',Megaphone]]}
] as const
const titles:Record<string,string> = { ...Object.fromEntries(nav.flatMap(g=>g.items.map(([key,label])=>[key,label]))),
  alerts:'Alerts',new:'New proposal',case:'Project details' }
type Panel = 'search'|'profile'|'help'|'filters'|'alerts'|'state'|''
const demoRole=()=>{const initial=sessionStorage.getItem('bhumi.actor');return initial&&Object.hasOwn(actors,initial)?initial as Actor:'National'}
function route(){
  const [key,id,parcelId,section]=location.hash.slice(1).split('/')
  return {page: Object.hasOwn(titles,key)?key:'overview',id,parcelId,section}
}
const fieldSnapshot='bhumi.survey.snapshot.v1'
function useRegistry(actor:Actor) {
  const [projects,setProjects]=useState<Project[]>([])
  const [failure,setFailure]=useState('')
  const [ready,setReady]=useState(false)
  const [synced,setSynced]=useState<Date|null>(null)
  const current=useRef(actor)
  const running=useRef<AbortController|null>(null)
  const tag=useRef('')
  const refresh=useCallback(async()=>{
    if(running.current && !running.current.signal.aborted)return
    const ctrl=new AbortController()
    running.current=ctrl
    try{
      const data=await loadRegister(actor,tag.current,ctrl.signal)
      if(ctrl.signal.aborted)return
      if(data){
        tag.current=data.tag
        const changed=new Set(data.list.map(p=>p.id))
        setProjects(old=>data.partial?[...data.list,...old.filter(p=>!changed.has(p.id))]:data.list)
        if(isDemo()&&actor==='Surveyor')try{localStorage.setItem(fieldSnapshot,JSON.stringify(data.list))}catch{ /* device storage may be full */ }
      }
      setReady(true)
      setFailure('')
      setSynced(new Date())
    }catch(err){
      if(ctrl.signal.aborted)return
      setFailure(err instanceof Error?err.message:'Connection error')
      if(isDemo()&&actor==='Surveyor'){
        try {
          const cached=JSON.parse(localStorage.getItem(fieldSnapshot)||'null')
          if(Array.isArray(cached)){setProjects(cached);setReady(true)}
        }catch{ /* invalid local copy */ }
      }
    }finally{
      if(running.current===ctrl)running.current=null
    }
  },[actor])
  useEffect(()=>{
    tag.current=''
    current.current=actor
    void refresh()
    const timer=setInterval(()=>{if(document.visibilityState==='visible')void refresh()},15000)
    window.addEventListener('online',refresh)
    window.addEventListener('offline',refresh)
    window.addEventListener('focus',refresh)
    return ()=>{
      clearInterval(timer)
      running.current?.abort()
      window.removeEventListener('online',refresh)
      window.removeEventListener('offline',refresh)
      window.removeEventListener('focus',refresh)
    }
  },[actor,refresh])
  async function save(id:string,body:Command|{proposal:NewProject;requestId:string;file?:Command['file']}){
    try{
      const project=await postChange(actor,id,body)
      if(current.current===actor){
        running.current?.abort()
        setProjects(old=>[project,...old.filter(x=>x.id!==project.id)])
        if(isDemo())tag.current=''
        void refresh()
      }
      return project
    }catch(err){if(current.current===actor)void refresh();throw err}
  }
  function clearScope(){
    running.current?.abort()
    setProjects([])
    setReady(false)
    setFailure('')
    setSynced(null)
  }
  return {projects,save,ready,failure,refresh,synced,clearScope}
}

export default function Register({logout}:{logout?:(all?:boolean)=>void}={}){
  const user=currentUser()
  const [actor,setActor]=useState<Actor>(()=>isDemo()?demoRole():user!.role as Actor)
  const canSubmit=isDemo()||actor==='Agency'
  const assigned=user?.state||(isDemo()&&actor==='State'?'Andhra Pradesh':'')
  const allowedPage=(key:string)=>key==='new'?canSubmit:key==='exchange'?!isDemo()&&['Collector','Finance'].includes(actor):key==='publication'?!isDemo()&&actor==='National':['calendar','work'].includes(key)?!isDemo():true
  const [where,setWhere]=useState(route)
  const {projects,save,ready,failure,refresh,synced,clearScope}=useRegistry(actor)
  const {id,parcelId,section}=where
  const page=allowedPage(where.page)?where.page:'overview'
  const [mobile,setMobile]=useState(false)
  const [narrow,setNarrow]=useState(()=>localStorage.getItem('bhumi.nav')==='narrow')
  const [panel,setPanel]=useState<Panel>('')
  const [query,setQuery]=useState('')
  const [state,setState]=useState('')
  const [sector,setSector]=useState('')
  const [district,setDistrict]=useState('')
  const [filter,setFilter]=useState('')
  const [workFilter,setWorkFilter]=useState(emptyFilter)
  const [metrics,setMetrics]=useState(()=>localStorage.getItem('bhumi.dashboard')||'Overview')
  const [toast,setToast]=useState('')
  const [returnPath,setReturnPath]=useState('projects')
  const dialog=useRef<HTMLDialogElement>(null)
  const toggle=(item:Panel)=>{setPanel(item);setMobile(false);setQuery('')}
  const switchActor=(role:Actor)=>{
    if(!isDemo())return
    sessionStorage.setItem('bhumi.actor',role)
    if(role!==actor && (role==='State'||actor==='State')){
      clearScope()
      setState(''); setDistrict('');setSector('')
    }
    setActor(role); toggle(''); setToast('Viewing as '+actors[role][1])
  }
  const region=assigned||state
  const setRegion=(s:string)=>{if(!assigned){setState(s);setDistrict('')}}
  const sorted=useMemo(()=>[...projects].filter(p=>!assigned||p.state===assigned).sort((a,b)=>b.updated.localeCompare(a.updated)),[projects,assigned])
  const context=useMemo(()=>sorted.filter(p=>!sector||p.sector===sector),[sorted,sector])
  const districts=Array.from(new Set(context.filter(p=>!region||p.state===region).map(p=>p.district))).sort()
  const rows=useMemo(()=>context.filter(p=>(!region||p.state===region)&&(!district||p.district===district)),[context,region,district])
  const day=today()
  const userId=user?.id
  const work=useMemo(()=>userId?workItems(rows,actor,userId,day):[],[rows,actor,userId,day])
  const queue=rows.filter(p=>['Submitted','Returned'].includes(p.stage))
  const alerts=rows.filter(p=>warnings(p).length).sort((a,b)=>dueDays(a)-dueDays(b))
  const active=sorted.find(p=>p.id===id)
  const name=user?.name||actors[actor][0]
  const roleLabel=actor==='State'&&!isDemo()?'State officer':actors[actor][1]
  const scoped=Boolean(state||sector||district)
  const navPage=page==='case'||page==='new'?'projects':page
  const go:Navigation['go']=(key,selection='')=>{
    setFilter(selection); toggle('')
    window.location.assign('#'+key)
    window.scrollTo(0,0)
  }
  const open:Navigation['open']=(key,parcel='',tab='')=>{
    if(page!=='case'&&page!=='new')setReturnPath(page)
    go('case/'+key+'/'+parcel+'/'+tab)
  }
  const back=()=>go(returnPath)
  const handoff:CaseProps={actor,switchActor,open,back,create:(proposal,requestId,file)=>save('',{proposal,requestId,file}),execute:save}
  const navProps={go,open,rows,context,region,setRegion,filter,sector,district}
  const newCase=()=>{
    setReturnPath(page==='new'||page==='case'?'projects':page)
    if(actor!=='Agency')switchActor('Agency')
    go('new')
  }
  useEffect(()=>{
    const change=()=>{setWhere(route());toggle('');window.scrollTo(0,0)}
    const desktop=window.matchMedia('(min-width: 941px)')
    const hideDrawer=()=>setMobile(false)
    desktop.addEventListener('change',hideDrawer)
    const keys=(e:KeyboardEvent)=>{
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();toggle('search')}
      if(e.key==='Escape'){toggle('')}
    }
    window.addEventListener('hashchange',change)
    window.addEventListener('keydown',keys)
    return ()=>{window.removeEventListener('hashchange',change);window.removeEventListener('keydown',keys);desktop.removeEventListener('change',hideDrawer)}
  },[])
  useEffect(()=>{
    if(panel){
      dialog.current?.showModal()
      dialog.current?.querySelector('input')?.focus()
    }else dialog.current?.close()
  },[panel])
  useEffect(()=>{
    document.title=((isDemo()&&active?.name)||titles[page])+' · BhumiSetu'
  },[active,page])
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2500);return()=>clearTimeout(t)},[toast])

  function findMatches(){
    if(panel!=='search')return []
    const term=query.trim().toLowerCase()
    const matches=(...fields:(string|undefined)[])=>fields.some(v=>v?.toLowerCase().includes(term))
    return sorted.flatMap(p=>{
      const entries:{name:string;label:string;to:()=>void}[]=[]
      if(matches(p.id,p.name,p.agency,p.district,p.state))entries.push({name:p.name,label:p.id+' · '+p.district+', '+p.state,to:()=>open(p.id)})
      if(term){
        for(const t of p.parcels) if(matches(t.ulpin,t.survey,t.id,t.village))entries.push({name:'Survey '+t.survey+' · '+t.village,label:p.name,to:()=>open(p.id,t.id)})
        for(const d of p.documents) if(matches(d.name))entries.push({name:d.name,label:p.name,to:()=>open(p.id,d.parcelId,'documents')})
      }
      return entries
    }).slice(0,16)
  }
  const hits=findMatches()
  function applyFilters(e:FormEvent<HTMLFormElement>){
    e.preventDefault()
    const f=new FormData(e.currentTarget)
    if(f.has('metrics')){
      const choice=String(f.get('metrics'))
      setMetrics(choice)
      localStorage.setItem('bhumi.dashboard',choice)
    }
    setSector(String(f.get('sector')||'')); setDistrict(String(f.get('district')||'')); toggle('')
  }
  const clear=()=>{setRegion('');setSector('');setDistrict('');setFilter('');toggle('')}
  return <div className={'bs'+(mobile?' bs-menu-open':'')+(narrow?' bs-narrow':'')}>
    {mobile&&<button className="bs-shade" aria-label="Close menu" onClick={()=>setMobile(false)}/>}
    <aside className="bs-side">
      <div className="bs-brand"><img src="/favicon.svg" width="45" height="45" alt=""/><strong>Bhumi<span>Setu</span></strong><button aria-label="Close menu" onClick={()=>setMobile(false)}><X size={21}/></button></div>
      <nav aria-label="Main">
        {nav.map(g=><div key={g.group}><div className="bs-nav-label">{g.group}</div>
          {g.items.filter(([key])=>allowedPage(key)).map(([key,label,Icon])=><button title={label} aria-label={label} key={key} aria-current={navPage===key?'page':undefined}
            onClick={()=>go(key)}><Icon size={19} strokeWidth={1.8}/><span>{label}</span>{key==='work'&&work.length>0&&<b>{work.length>999?'999+':work.length}</b>}{key==='approvals'&&queue.length>0&&<b>{queue.length}</b>}</button>)}
        </div>)}
      </nav>
      <div className="bs-sidebar-base">
        <svg viewBox="0 0 250 130" preserveAspectRatio="none" aria-hidden="true">{Array.from({length:24},(_,i)=>
          <path key={i} d={`M-10 ${20+4*i} C65 ${68+i*5},89 ${-22+6*i},163 ${39+4*i} S232 ${70+4*i},282 ${22+i*4}`} fill="none" stroke="currentColor"/>)}</svg>
        <button onClick={()=>toggle('help')} title="Help & tools"><CircleHelp size={19}/><span>Help & tools</span><ArrowUpRight size={15}/></button>
        <div className="bs-signature"><Landmark size={20}/><div>Department of Land Resources<small>Ministry of Rural Development</small></div></div>
      </div>
    </aside>
    <div className="bs-body" inert={mobile}>
      <header className="bs-bar">
        <button className="bs-icon bs-toggle" aria-label="Toggle sidebar" onClick={()=>{
          if(window.matchMedia('(max-width: 940px)').matches)setMobile(!mobile)
          else {localStorage.setItem('bhumi.nav',narrow?'wide':'narrow');setNarrow(!narrow)}
        }}><PanelLeft size={20}/><Menu size={22}/></button>
        <div className="bs-topmobile"><img src="/favicon.svg" width="33" alt=""/>BhumiSetu</div>
        <button className="bs-find" onClick={()=>toggle('search')} aria-label="Search register"><Search size={17}/><span>Search projects, parcels, documents…</span><kbd>Ctrl K</kbd></button>
        <div className="bs-spacer"/>
        <button className={'bs-live'+(user?' bs-staff-live':'')} onClick={()=>{void refresh();setToast('Refreshing register')}} title={synced?'Refresh · Last checked '+synced.toLocaleTimeString():'Refresh register'}><i className={failure?'bs-off':''}/>{failure?'Offline':synced?'Live':'Syncing'}<span>{isDemo()?'Demo data':user?.district||'Staff access'}</span></button>
        <button className="bs-icon bs-bell" onClick={()=>toggle('alerts')} title="Alerts" aria-label="Alerts"><Bell size={20}/>{!!alerts.length&&<i/>}</button>
        <button className="bs-profile" aria-label={isDemo()?'Switch demo role':'Account and sign out'} onClick={()=>toggle('profile')}><span className="bs-avatar">{name.split(' ').map(s=>s[0]).slice(0,2).join('')}</span><span>{name}<small>{roleLabel}</small></span><ChevronDown size={15}/></button>
      </header>
      <main className="bs-main">
        {failure&&<div role="alert" className="bs-warning"><WifiOff size={16}/> {ready?'Showing the last register snapshot. Reconnect to update.':'Register unavailable. '+failure}<button onClick={()=>void refresh()}><RefreshCw size={14}/> Retry</button></div>}
        {!ready&&!failure&&<div className="bs-empty" role="status">Loading register…</div>}
        {ready&&page!=='case'&&page!=='new'&&<>
          <div className="bs-heading">
            <div><h1>{page==='overview'?region?region+' overview':'National overview':titles[page]}</h1>
            <p>{page==='overview'?'Land acquisition and project progress '+(district?'in '+district:region?'in '+region:'across India'):{work:[roleLabel,user?.agency,user?.district,user?.state].filter(Boolean).join(' · '),projects:'Follow each proposal from submission to possession.',map:'Explore acquired land by state and locate surveyed parcels.',finance:'Track assessments, transfers and payment reversals.',documents:'Find evidence and review earlier versions.',approvals:'Review submissions and requests for corrections.',families:'Track affected families and resettlement progress.',field:'Verify parcels and capture locations in the field.',reports:'Compare progress and export management reports.',history:'Review recorded actions across the register.',alerts:'Review deadlines, blockers and outstanding decisions.',calendar:'Review upcoming milestones, reminders and escalations.',exchange:'Verify signed records and review discrepancies.',publication:'Review the national totals and approve a public notice.'}[page]}</p></div>
            <div className="bs-actions">
              <button className="bs-btn" onClick={()=>toggle('state')} disabled={!!assigned}><MapPinned size={16}/><span>{region||'All India'}</span><ChevronDown size={15}/></button>
              <button className={'bs-btn'+(sector||district?' bs-chosen':'')} aria-label="Filters" title="Filters" onClick={()=>toggle('filters')}><SlidersHorizontal size={16}/><span>Filters</span></button>
              {canSubmit&&<button className="bs-btn bs-primary" onClick={newCase}><Plus size={17}/>New proposal</button>}
            </div>
          </div>
          {(scoped||filter)&&<div className="bs-filtered">
            {[state,district,sector,filter].filter(Boolean).map((t,i)=><span key={i}>{t}</span>)}
            <button onClick={clear}>Clear filters <X size={14}/></button>
          </div>}
          {page==='overview'&&user&&<WorkSummary actor={actor} role={roleLabel} work={work} scoped={scoped} show={()=>{setWorkFilter(emptyFilter);go('work')}}/>}
          {page==='work'?<WorkQueue actor={actor} work={work} filter={workFilter} update={setWorkFilter} scoped={scoped} clear={clear} go={go} open={open}/>:
            ['calendar','exchange','publication'].includes(page)?<Services key={page} page={page} rows={rows} open={open}/>:page==='overview'?<Overview {...navProps} metrics={metrics}/>:page==='projects'||page==='approvals'?<Portfolio key={page+filter} {...navProps} rows={page==='approvals'?queue:rows} approvals={page==='approvals'}/>:<Operations {...navProps} actor={actor} page={page} alerts={alerts} />}
        </>}
        {ready&&page==='case'&&(active?<CaseDetail key={id+':'+(parcelId||'')+':'+(section||'')} {...handoff} project={active} parcelId={parcelId||undefined} section={section||undefined}/>:<div className="bs-empty"><AlertCircle/> This project is outside your current scope.<button className="bs-btn" onClick={()=>go('projects')}><ArrowLeft size={16}/> See projects</button></div>)}
        {ready&&page==='new'&&<NewProposal {...handoff}/>}
      </main>
    </div>
    <dialog ref={dialog} className="bs-dialog" aria-label={panel||'Register options'} onCancel={()=>toggle('')} onClick={e=>{if(e.target===dialog.current)toggle('')}}>
      <div className="bs-popup" key={panel}>
        <div className="bs-phead"><h2>{{search:'Search register',profile:isDemo()?'Switch demo role':'Your account',help:'Help & tools',state:'Select region',filters:'Filter workspace',alerts:'Alerts'}[panel||'search']}</h2>
          <button aria-label="Close dialog" onClick={()=>toggle('')} className="bs-icon"><X size={19}/></button></div>
        {(panel==='search'||panel==='state')&&<label className="bs-searchbox"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={panel==='state'?'Search states and union territories':'Project, survey number, village, file or ID'} onKeyDown={e=>{if(e.key==='Enter'&&panel==='search')hits[0]?.to()}}/></label>}
        {panel==='profile'&&user&&<p><strong>{user.name}</strong><br/>{user.email}<br/>{[roleLabel,user.agency,user.district,user.state].filter(Boolean).join(' · ')}</p>}
        {panel==='profile'&&isDemo()&&<p>Roles simulate officer handoffs in this local demo. Use fictional data only.</p>}
        {panel==='alerts'&&<p>{alerts.length} projects need attention in your current view.</p>}
        <div className="bs-pitems">
          {panel==='profile'&&user&&<><button onClick={()=>logout?.()}><LogOut size={16}/>Sign out</button><button onClick={()=>logout?.(true)}>Sign out on all devices</button></>}
          {panel==='profile'&&isDemo()&&(Object.keys(actors) as Actor[]).map(a=><button key={a} onClick={()=>switchActor(a)}><div>{actors[a][1]}<small>{actors[a][0]}</small></div>{actor===a&&<Check size={18}/>}</button>)}
          {panel==='search'&&(hits.length?hits.map((h,i)=><button key={i} onClick={h.to}><div>{h.name}<small>{h.label}</small></div><ChevronRight size={16}/></button>):<p>No matching projects, parcels or documents.</p>)}
          {panel==='state'&&['',...states].filter(s=>(s||'All India').toLowerCase().includes(query.trim().toLowerCase())).map(s=><button key={s} onClick={()=>{setRegion(s);toggle('')}}>{s||'All India'}{s===region&&<Check size={18}/>}</button>)}
          {panel==='alerts'&&alerts.slice(0,6).map(p=><button key={p.id} onClick={()=>open(p.id)}><div>{p.name}<small>{warnings(p).join(' · ')}</small></div><ChevronRight size={16}/></button>)}
          {panel==='help'&&!isDemo()&&<>
            <button onClick={()=>go('work')}><ListChecks size={17}/><div>{roleLabel}<small>{responsibilities[actor].description}</small></div><ChevronRight size={16}/></button>
            <p>A project agency submits each proposal. The district collector reviews it and assigns fieldwork. Field surveyors verify approved parcels. Contact your administrator for a change in role or jurisdiction.</p>
            <a href="/proposal.pdf" target="_blank" rel="noopener"><FileDown size={17}/>View solution proposal<ArrowUpRight size={16}/></a>
            <a href="/?public=1" target="_blank" rel="noopener"><Megaphone size={17}/>View public bulletin<ArrowUpRight size={16}/></a>
            <p>Payments record external treasury evidence. This register cannot move money. Field surveyors can save encrypted drafts offline while signed in. Return to the same parcel to sync.</p>
          </>}
          {panel==='help'&&isDemo()&&<>
            <p>This pilot uses fictional records stored on this computer. Choose New proposal to start as an agency. Switch officers from your profile or a parcel’s next action. To queue a field survey offline, first open the case online as a surveyor.</p>
            <button onClick={()=>{const example=sorted.find(p=>p.name==='Guntur Canal Modernisation');if(example)open(example.id)}}><Layers3 size={17}/>Explore the 12 ha example<ChevronRight size={16}/></button>
            <a href="/proposal.pdf" target="_blank" rel="noopener"><FileDown size={17}/>View solution proposal<ArrowUpRight size={16}/></a>
            <a href="/?classic=1"><Settings2 size={17}/><div>Specialist tools<small>Open the original workspace with separate demo records</small></div><ArrowUpRight size={16}/></a>
            <p>Acquisition is counted at award for this demonstration. The map is indicative, and payment entries never move funds. No official records or government services are connected.</p>
          </>}
          {panel==='filters'&&<form onSubmit={applyFilters}>
            {page==='overview'&&<label>Dashboard metrics<select defaultValue={metrics} name="metrics"><option>Overview</option><option>Land milestones</option><option>Compensation and R&R</option><option>Notices and deadlines</option></select></label>}
            <label>Sector<select defaultValue={sector} name="sector"><option value="">All sectors</option>{sectors.map(s=><option key={s}>{s}</option>)}</select></label>
            <label>District<select defaultValue={district} name="district"><option value="">All districts</option>{districts.map(s=><option key={s}>{s}</option>)}</select></label>
            <div className="bs-actions"><button className="bs-btn" type="button" onClick={()=>{if(page==='overview'){localStorage.removeItem('bhumi.dashboard');setMetrics('Overview')}clear()}}>Reset all</button><button className="bs-btn bs-primary">Apply filters</button></div>
          </form>}
        </div>
        {panel==='alerts'&&<button className="bs-btn bs-primary" onClick={()=>go('alerts')}>All alerts <ChevronRight size={16}/></button>}
      </div>
    </dialog>
    {toast&&<div className="bs-toast" role="status"><Check size={17}/>{toast}</div>}
  </div>
}
