import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import {
  ArrowLeft, ArrowRight, Check, ChevronRight, CircleAlert, ClipboardList, Copy, Eye, EyeOff,
  KeyRound, Landmark, LockKeyhole, LogOut, Mail, RefreshCw, Search, ShieldCheck, Smartphone,
  UserPlus, UsersRound, X, ChevronLeft, Clock3, QrCode,
} from 'lucide-react'
import { authRequest, type User, type Session } from './session'
import { states } from './data'
import { PrivacyHelp } from './PrivacyHelp'
import '@fontsource-variable/inter'
import './Access.css'

type Props = {session: Session; onSession: (session: Session) => void; logout: (all?: boolean) => void}
type Enrolment = {uri:string;secret:string;email:string;label:string;token:string;serverTime:number;expiresAt:number}
type Staff = User & {status: 'active' | 'pending' | 'disabled'; inviteExpiresAt?:number|null}
type Pairing = {ticket:string;code:string;expiresAt:number}
function useExpiryClock(){
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{
    const check=window.setInterval(()=>setNow(Date.now()),30000)
    return ()=>clearInterval(check)
  },[])
  return now
}
type AuditEvent = {at: string; actor: string; project: string | null; action: string}
type Invitation = {token: string; email: string}
type Change = 'reset' | 'disable' | 'revoke'
type Panel = {page: 'invite'; role?:User['role']} | {page: 'receipt'; invite: Invitation} |
  {page: 'manage' | Change; staff: Staff}

const roles: Record<User['role'], string> = {
  Agency: 'Project agency', Collector: 'District collector', Surveyor: 'Field surveyor',
  Finance: 'Finance officer', Rehabilitation: 'R&R officer', State: 'State officer',
  National: 'National officer', Auditor: 'National auditor', Admin: 'Administrator',
}
const descriptions: Record<User['role'], string> = {
  Agency: 'Creates and revises proposals for one agency in the district and confirms handover.',
  Collector: 'Reviews proposals, assigns surveys and records decisions, awards, possession and closure in the district.',
  Surveyor: 'Records field observations and GPS details for assigned parcels and the unassigned district pool.',
  Finance: 'Reconciles compensation and treasury records in the district.',
  Rehabilitation: 'Tracks rehabilitation and resettlement in the district.',
  State: 'Reviews projects across one state or union territory.',
  National: 'Reviews projects and progress nationwide.',
  Auditor: 'Reviews register activity and project history nationwide.',
  Admin: 'Manages accounts and reviews access events. This role has no case access.',
}
const statusLabels = {active: 'Active', pending: 'Invited', expired: 'Expired', disabled: 'Disabled'}
const statusAt=(staff:Staff,now:number)=>staff.status==='pending'&&(!staff.inviteExpiresAt||staff.inviteExpiresAt<=now)?'expired':staff.status
const scope = (u: User) => [u.agency, u.district, u.state].filter(Boolean).join(' · ') ||
  (u.role === 'Admin' ? 'Accounts only' : 'All India')

function Brand() {
  return <div className="ba-brand"><img src="/favicon.svg" alt="" width="44" height="44"/>
    <strong>Bhumi<span>Setu</span></strong></div>
}

// An illustrative survey tile. No register data or external map requests on the sign-in screen.
function SurveyTile() {
  return <svg className="ba-tile" viewBox="0 0 560 342" fill="none" aria-hidden="true">
    <defs>
      <pattern id="ba-grid" width="64" height="32" patternUnits="userSpaceOnUse">
        <path stroke="#9ee6c2" strokeOpacity=".2" strokeWidth=".7" d="M0 16 32 0 64 16 32 32Z"/>
      </pattern>
      <pattern id="ba-furrows" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(63)">
        <path d="M0 0V7" stroke="#124c39" strokeOpacity=".27" strokeWidth="3"/>
      </pattern>
      <linearGradient id="ba-fields" x2=".9" y2="1">
        <stop stopColor="#a1e2a5"/><stop offset=".65" stopColor="#49b47b"/><stop offset="1" stopColor="#167956"/>
      </linearGradient>
      <clipPath id="ba-top"><path d="M34 158 280 35 526 158 280 281Z"/></clipPath>
      <g id="ba-tree">
        <ellipse rx="8" ry="3" cx="4" cy="0" fill="#035539" opacity=".5"/>
        <path d="M0 0V-13" stroke="#225239" strokeWidth="2"/>
        <path d="M0-33-8-7Q0-2 8-7Z" fill="#106749"/><path d="M0-33-8-7 0-4Z" fill="#34945d"/>
      </g>
    </defs>
    <path d="M-40 160 280 0 600 160 280 320Z" fill="url(#ba-grid)"/>
    <path d="M34 193 280 70 526 193 280 316Z" fill="#021f18" opacity=".46"/>
    <path d="M34 158 280 281V303L34 180Z" fill="#105d49"/>
    <path d="M526 158 280 281V303L526 180Z" fill="#124d3d"/>
    <path d="M34 168 280 291 526 168" stroke="#66ca98" strokeWidth="1" opacity=".6"/>
    <g clipPath="url(#ba-top)">
      <path fill="url(#ba-fields)" d="M0 0H560V300H0z"/>
      <path d="M0 150 160 70 248 114 87 194Z" fill="#a9d17c"/>
      <path d="M105 116 215 61 275 91 165 146Z" fill="#54ad6c"/>
      <path d="M301 75 392 29 517 91 426 137Z" fill="#2d9467"/>
      <path d="M276 236 369 189 434 222 341 268Z" fill="#86ca78"/>
      <path d="M0 150 160 70 248 114 87 194ZM301 75 392 29 517 91 426 137ZM276 236 369 189 434 222 341 268Z" fill="url(#ba-furrows)"/>
      <path d="M0 245 460 15M53 265 513 35M106 285 566 55M159 305 619 75M210 325 670 95M-45 224 415-6M-92 201 368-29M95 20 555 250M42 40 502 270M-11 60 449 290M-64 80 396 310M-117 100 343 330M148 0 608 230" stroke="#edfcc4" strokeWidth="1" opacity=".68"/>
      <path d="M-4 137C113 91 204 203 264 125S423 186 546 92" stroke="#c3e699" strokeWidth="27"/>
      <path d="M-4 137C113 91 204 203 264 125S423 186 546 92" stroke="#69cfcb" strokeWidth="22"/>
      <path d="M-4 128C113 82 204 194 264 116S423 177 546 83" stroke="#176f68" strokeWidth="3" opacity=".56"/>
      <path d="M74 117q11 0 29 5m56 28q18 6 27 6m-40-15 17 5m67 1q11-5 18-14m84-26 36 16m54 14q16 2 46-3" stroke="#e9fff5" strokeLinecap="round" strokeWidth="1.8" opacity=".77"/>
      <path d="M-30 61 485 319M99 247 528 32" stroke="#498b63" strokeWidth="11"/>
      <path d="M-30 61 485 319M99 247 528 32" stroke="#e6ebbf" strokeWidth="8"/>
      <path d="m291 151 56-28" stroke="#fcf3d6" strokeWidth="10"/>
      <path d="m287 147 56-28m-48 36 56-28" stroke="#317352" strokeWidth="2"/>
      <path d="m292 163 66-33 88 44-66 33z" fill="#c8ec79" stroke="#f4ffba" strokeWidth="2.5"/>
    </g>
    <path d="M34 158 280 35 526 158 280 281Z" stroke="#d0fdb3" opacity=".55"/>
    {[[143,115],[159,109],[167,120],[318,81],[331,86],[341,92],[364,93],[168,208],[181,214],[194,220],[214,230],[222,218],[451,154],[466,159]].map(([x,y]) =>
      <use key={x} href="#ba-tree" x={x} y={y} />)}
    {[[292,163],[358,130],[446,174],[380,207]].map(([x,y]) =>
      <circle key={x} cx={x} cy={y} r="4" fill="#f7ffe7" stroke="#247e52" strokeWidth="1.4"/>)}
    <ellipse cx="369" cy="168" rx="20" ry="9" fill="#167e49" opacity=".26"/>
    <ellipse cx="369" cy="168" rx="12" ry="5" fill="#136241" stroke="#fff"/>
    <path d="M369 164C362 155 344 134 344 119a25 25 0 0 1 50 0C394 134 376 155 369 164Z" fill="#074e39" stroke="#fff" strokeWidth="3.5"/>
    <circle cx="369" cy="119" r="9.5" fill="#c4f480"/>
    <path d="M33 129V96h33m427 0h33v33M33 196v33h33m427 0h33v-33" stroke="#9cdab1" strokeWidth="1.6" opacity=".64"/>
  </svg>
}

function Message({text, error = true}: {text: string; error?: boolean}) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { if (text && error) box.current?.focus() }, [text, error])
  return text ? <div ref={box} tabIndex={-1} role={error ? 'alert' : 'status'} className={'ba-msg'+(error ? ' ba-error' : '')}>
    {error ? <CircleAlert size={18}/> : <Check size={18}/>}<span>{text}</span>
  </div> : null
}

function passwordIssue(value:string,email?:string) {
  const password = value.normalize('NFC')
  const size = [...password].length
  const flat = password.trim().toLowerCase()
  if (size < 15) return `Add ${15-size} more character${size===14?'':'s'} to reach 15.`
  if (size > 128) return 'Use up to 128 characters.'
  if (!flat || flat===email || /^(.)\1+$/u.test(flat)) return 'Choose a unique password.'
  return ''
}

// Never leave a revealed credential visible when returning to a shared screen.
function useMaskOnLeave(mask:()=>void) {
  const latest=useRef(mask)
  useEffect(()=>{latest.current=mask},[mask])
  useEffect(()=>{
    const hide=()=>latest.current()
    const visibility=()=>{if(document.hidden)hide()}
    window.addEventListener('blur',hide)
    document.addEventListener('visibilitychange',visibility)
    return ()=>{
      window.removeEventListener('blur',hide)
      document.removeEventListener('visibilitychange',visibility)
    }
  },[])
}
function Password({email,maskSetup}: {email?:string;maskSetup?:()=>void}) {
  const isNew = !!email
  const [shown, show] = useState(false)
  useMaskOnLeave(()=>show(false))
  const [issue,setIssue] = useState('')
  return <div className="ba-field">
    <label htmlFor="ba-password">{isNew ? 'Create a password' : 'Password'}</label>
    <div className="ba-input" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))show(false)}}>
      <LockKeyhole size={18}/>
      <input id="ba-password" type={shown ? 'text' : 'password'} name="password" required maxLength={256}
        aria-invalid={!!issue} aria-describedby={isNew?'ba-password-help':undefined}
        onFocus={maskSetup} onChange={isNew?e=>setIssue(passwordIssue(e.currentTarget.value,email)):undefined}
        autoComplete={isNew ? 'new-password' : 'current-password'} placeholder={isNew ? '15–128 characters' : 'Enter your password'}/>
      <button type="button" aria-label={(shown ? 'Hide' : 'Show')+' password'}
        onClick={e=>{e.currentTarget.focus();maskSetup?.();show(!shown)}}>
        {shown ? <EyeOff size={18}/> : <Eye size={18}/>}
      </button>
    </div>
    {isNew && <small id="ba-password-help" className={issue?'ba-invalid':''}>
      {issue || 'Use 15–128 characters. Avoid your name or email.'}
    </small>}
  </div>
}

const timeIST = new Intl.DateTimeFormat('en-GB',{
  timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',
})

// A local server and its browser usually share the same system clock. Always
// show the server time so the user can compare it with the separate phone.
function ClockCheck({enrol,local,onExpiry}:{enrol?:Enrolment;local:boolean;onExpiry:()=>void}) {
  const [now,setNow] = useState(enrol?.serverTime)
  const [skew,setSkew] = useState(false)
  const [offline,setOffline] = useState(false)
  const [attempt,retry] = useState(0)
  useEffect(()=>{
    let cancelled=false, busy=false
    let mark=performance.now(), localMark=Date.now(), serverMark=enrol?.serverTime
    const sync=async()=>{
      if (cancelled||busy||document.hidden) return
      busy=true
      try{
        const start=performance.now()
        const {serverTime}=await authRequest<{serverTime:number}>('time')
        if(cancelled)return
        if(!Number.isFinite(serverTime))throw Error()
        mark=performance.now()
        localMark=Date.now()
        serverMark=serverTime+(mark-start)/2
        setSkew(Math.abs(localMark-serverMark)>15000)
        setOffline(false)
        setNow(serverMark)
      }catch{if(!cancelled)setOffline(true)}
      finally{busy=false}
    }
    void sync()
    const timer=window.setInterval(()=>{
      const elapsed=performance.now()-mark
      if(elapsed>=60000||Math.abs(Date.now()-localMark-elapsed)>5000){
        mark=performance.now()
        localMark=Date.now()
        if(serverMark!==undefined)serverMark+=elapsed
        void sync()
      }
      if(serverMark!==undefined)setNow(serverMark+performance.now()-mark)
    },1000)
    window.addEventListener('focus',sync)
    return ()=>{cancelled=true;window.clearInterval(timer);window.removeEventListener('focus',sync)}
  },[enrol,attempt])
  useEffect(()=>{
    if(enrol&&now&&now>=enrol.expiresAt)onExpiry()
  },[enrol,now,onExpiry])
  return <aside className={'ba-clock'+(skew||offline?' ba-clock-alert':'')} aria-label="Time check">
    <div><Clock3 size={15}/><strong>Server time</strong>
      <time>{offline?'Unavailable':now?timeIST.format(now)+' IST':'Checking…'}</time>
      <button type="button" className="ba-link" onClick={()=>retry(i=>i+1)} aria-label="Recheck server time">
        <RefreshCw size={14}/>Recheck
      </button>
    </div>
    {skew && <b>Your device and the server differ by over 15 seconds. </b>}
    Use automatic date and time on your phone. {local?
      <>On this PC, open <b>Settings → Time &amp; language → Date &amp; time → Sync now</b> if the clocks differ.</>:
      <>If the server time is wrong, contact your administrator.</>}
    {enrol&&<small>Finish setup by {new Date(enrol.expiresAt).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})} IST.</small>}
  </aside>
}

function Code({maskSetup,label}:{maskSetup?:()=>void;label?:string}) {
  return <label className="ba-field">Authenticator code
    <span className="ba-input">
      <Smartphone size={18}/>
      <input type="password" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}"
        onFocus={maskSetup} onInput={e=>{e.currentTarget.value=e.currentTarget.value.replace(/\s/gu,'')}}
        maxLength={32} placeholder="6-digit code" title="Enter six digits from your authenticator app" required/>
    </span>
    <small>{label?<>Use the entry for <b>{label}</b>.</>:'Use an unused code from your app.'} Codes change every 30 seconds.</small>
  </label>
}

function Authenticator({uri,secret,label}: Enrolment) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let current = true
    // Render in the browser so the provisioning URI never leaves this device.
    import('qrcode').then(qr => {
      if (current && canvas.current) return qr.default.toCanvas(canvas.current, uri, {width: 220, margin: 4})
    }).catch(()=>{ if (current) setFailed(true) })
    return ()=>{ current = false }
  }, [uri])
  return <div className="ba-pair">
    {!failed && <canvas width="220" height="220" ref={canvas} aria-label="QR code for authenticator setup" role="img"/>}
    <div>
      <b>Link your authenticator</b>
      <p>{failed ? 'Add a time-based account manually using this key.' :
        'Scan this QR code in your authenticator app.'}</p>
      <p>Keep your QR code and key private.</p>
      <details open={failed || undefined}>
        <summary>Enter a key instead</summary>
        <p>Add <b>{label}</b> as a time-based account.</p>
        <code>{secret}</code>
      </details>
    </div>
  </div>
}

function BrowserPairing({pair,onEnrol,cancel}:{pair:Pairing;onEnrol:(e:Enrolment)=>void;cancel:(message:string)=>void}){
  const [warning,warn]=useState('')
  const [left,setLeft]=useState(()=>Math.ceil((pair.expiresAt-Date.now())/1000))
  const handlers=useRef({onEnrol,cancel})
  useEffect(()=>{handlers.current={onEnrol,cancel}},[onEnrol,cancel])
  useEffect(()=>{
    let done=false
    let next:number|undefined
    const clock=window.setInterval(()=>setLeft(Math.max(0,Math.ceil((pair.expiresAt-Date.now())/1000))),1000)
    const poll=async()=>{
      if(done)return
      try{
        const {approved}=await authRequest<{approved:boolean}>('pair-status',{ticket:pair.ticket})
        if(done)return
        if(approved){
          const data=await authRequest<Omit<Enrolment,'token'>>('enroll',{token:pair.ticket})
          if(!done)handlers.current.onEnrol({...data,token:pair.ticket})
          return
        }
        warn('')
      }catch(e){
        if(done)return
        if(!(e instanceof TypeError)||Date.now()>pair.expiresAt){
          handlers.current.cancel(e instanceof Error?e.message:'Pairing unavailable. Please retry.')
          return
        }
        warn('Connection lost. Reconnecting…')
      }
      next=window.setTimeout(poll,2000)
    }
    next=window.setTimeout(poll,1200)
    return ()=>{done=true;clearInterval(clock);clearTimeout(next)}
  },[pair])
  return <section className="ba-device">
    <div className="ba-ticket">
      <span>Browser pairing code</span><strong>{pair.code}</strong>
      <small>Expires in {Math.floor(left/60)}:{String(left%60).padStart(2,'0')}</small>
    </div>
    <ol>
      <li>In the BhumiSetu folder, open <b>scripts → windows → Setup-Administrator.cmd</b>.</li>
      <li>Enter these eight characters in the terminal. Keep this tab open.</li>
      <li>This page will show the authenticator QR code after you approve.</li>
    </ol>
    <div role="status"><span className="ba-wait"/>{warning||'Waiting for local approval…'}</div>
    <button type="button" className="ba-link" onClick={()=>{void authRequest('pair-cancel',{ticket:pair.ticket}).catch(()=>{});cancel('')}}>Cancel pairing</button>
  </section>
}

function SignIn({session, onSession}: Pick<Props,'session'|'onSession'>) {
  const now=useExpiryClock()
  const [activate,setActivate] = useState(session.setup)
  const [enrol,setEnrol] = useState<Enrolment>()
  const [masked,mask] = useState(false)
  const [pair,setPair] = useState<Pairing>()
  const [showToken,toggleToken] = useState(false)
  useMaskOnLeave(()=>{toggleToken(false);if(enrol)mask(true)})
  const acceptEnrolment=(value:Enrolment)=>{mask(document.hidden);setEnrol(value)}
  const canPair=!!(session.setup&&session.localPairing&&activate&&!enrol)
  const [pending,setPending] = useState(false)
  const [error,setError] = useState('')
  const heading = useRef<HTMLHeadingElement>(null)
  const title = pair ? 'Approve this browser' : enrol ? 'Set up your account' : !activate ? 'Sign in' :
    session.setup ? 'Set up the administrator' : 'Activate your account'
  useEffect(()=>{
    document.title = title+' · BhumiSetu'
    heading.current?.focus({preventScroll:true})
  },[title])
  const change = (value: boolean) => {setActivate(value);setEnrol(undefined);setPair(undefined);setError('');toggleToken(false);mask(false)}
  const local=location.protocol==='http:'&&['localhost','127.0.0.1'].includes(location.hostname)
  const expire=useCallback(()=>{
    setEnrol(undefined)
    mask(false)
    setError(session.setup&&session.localPairing?
      'Setup expired. Choose Pair this browser again and scan the new QR code.':
      'Setup expired. Ask your administrator for a new code and scan the new QR code.')
  },[session.setup,session.localPairing])
  async function startPairing(){
    setPending(true);setError('')
    try{setPair(await authRequest<Pairing>('pair-request',{}))}
    catch(err){setError(err instanceof Error?err.message:'Unable to begin pairing.')}
    finally{setPending(false)}
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending) return
    const form=e.currentTarget
    const f = new FormData(form)
    const field = (name: string) => String(f.get(name) ?? '')
    const password = field('password')
    const code = field('code')
    setPending(true)
    setError('')
    try {
      if (enrol) {
        const issue = passwordIssue(password,enrol.email)
        if (issue) throw new Error(issue)
        mask(true)
        onSession(await authRequest<Session>('activate',{token: enrol.token,password,code}))
      } else if (activate) {
        const token = field('token').replace(/[\s\u200B\uFEFF]/gu,'')
        if(/^\d{6}$/.test(token))throw Error('The six-digit authenticator code is used in the next step. Enter the longer activation code here.')
        if(!/^[\w-]{43}$/.test(token))throw Error('Paste the full 43-character code, including any hyphens or underscores. Leave out labels and punctuation.')
        const result = await authRequest<Omit<Enrolment,'token'>>('enroll',{token})
        acceptEnrolment({...result,token})
      } else {
        onSession(await authRequest<Session>('login',{email: field('email').trim(),password,code}))
      }
    } catch(err) {
      const previous=form.elements.namedItem('code')
      if(previous instanceof HTMLInputElement)previous.value=''
      setError(err instanceof Error ? err.message : 'Unable to continue. Please try again.')
    } finally { setPending(false) }
  }
  return <main className="ba ba-welcome">
    <div className="ba-intro">
      <Brand/>
      <div className="ba-hero">
        <p className="ba-title">National land<br/><span>acquisition register</span></p>
        <p>Follow each parcel from proposal to possession.</p>
        <SurveyTile/>
      </div>
      <div className="ba-department"><Landmark size={23}/><div>Department of Land Resources
        <small>Ministry of Rural Development</small></div></div>
    </div>
    <div className="ba-login">
      <div className="ba-box">
        <div className="ba-eyebrow"><ShieldCheck size={17}/>{activate ? 'Account activation · '+(enrol ? '2' : '1')+' of 2' : 'Staff access'}</div>
        <h1 ref={heading} tabIndex={-1}>{title}</h1>
        <p>{pair?'Only approve this tab on your own computer. Never share the pairing code.':enrol ? <>Activating <strong>{enrol.email}</strong></> :
          !activate ? 'Use your work email and authenticator app.' :
          canPair ? 'Confirm this browser from your Windows terminal, then set your password and authenticator.' :
          session.setup ? 'Enter the latest setup code issued by the server operator.' :
          'Enter the one-time invitation code from your administrator.'}</p>
        {pair?<BrowserPairing pair={pair} onEnrol={details=>{setPair(undefined);acceptEnrolment(details)}} cancel={msg=>{setPair(undefined);setError(msg)}}/>:<>
        {canPair&&<section className="ba-pair-start">
          <button className="ba-btn ba-primary" type="button" disabled={pending} onClick={startPairing}>
            <ShieldCheck size={18}/>Pair this browser<ArrowRight size={18}/>
          </button>
          <span>Open <strong>Setup-Administrator.cmd</strong> in the scripts/windows folder on this PC. No staff invitation needed.</span>
          <div className="ba-or">or use a setup code</div>
        </section>}
        <form onSubmit={submit} onInput={()=>{if(error)setError('')}} key={title} aria-busy={pending}>
          {enrol ? <>
            {masked?<button type="button" className="ba-link ba-reveal" onClick={()=>mask(false)}>
              <QrCode size={16}/>Show setup QR code
            </button>:<Authenticator {...enrol}/>}
            <Password email={enrol.email} maskSetup={()=>mask(true)}/>
            <Code label={enrol.label} maskSetup={()=>mask(true)}/>
          </> : activate ? <div className="ba-field"><label htmlFor="activation">{session.setup ? 'Setup code' : 'Invitation code'}</label>
            <span className="ba-input"><KeyRound size={18}/><input id="activation" name="token" type={showToken?'text':'password'} required
              placeholder="Paste the 43-character code" maxLength={256} autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}/>
              <button type="button" aria-label={showToken?'Hide activation code':'Show activation code'} onClick={()=>toggleToken(!showToken)}>
                {showToken?<EyeOff size={18}/>:<Eye size={18}/>}
              </button></span>
            {session.setup&&<small>{session.setupExpiresAt&&session.setupExpiresAt>now
              ?'Only the latest code works. Expires '+new Date(session.setupExpiresAt).toLocaleString()+'.'
              :canPair?'No active long code. Choose Pair this browser above.':'Ask the server operator to issue a setup code.'}</small>}
          </div> : <>
            <label className="ba-field">Work email
              <span className="ba-input"><Mail size={18}/><input name="email" type="email" required
                placeholder="name@department.gov.in" maxLength={254} autoComplete="username" spellCheck={false}/></span>
            </label>
            <Password/>
            <Code/>
          </>}
          <Message text={error}/>
          {(enrol||!activate)&&<ClockCheck enrol={enrol} local={local} onExpiry={expire}/>}
          <button className={'ba-btn'+(canPair?'':' ba-primary')} disabled={pending}>
            {pending ? 'Please wait…' : enrol ? 'Activate and sign in' : activate ? 'Continue' : 'Sign in'}
            <ArrowRight size={18}/>
          </button>
        </form>
        <div className="ba-links">
          {activate ? <button className="ba-link" disabled={pending} onClick={()=>change(!!enrol)}>
            <ArrowLeft size={16}/>{enrol ? 'Use another code' : 'Back to sign in'}
          </button> : <><span>Have an invitation?</span>
            <button className="ba-link" disabled={pending} onClick={()=>change(true)}>Activate account<ChevronRight size={16}/></button></>}
        </div>
        {!enrol&&<div className="ba-links"><a href="/?public=1" className="ba-link">View public bulletin <ArrowRight size={14}/></a></div>}
        <details className="ba-help">
          <summary>Need help signing in?</summary>
          <p>{session.setup && activate && !enrol ? <>A server operator can issue a replacement code from a private terminal. Use the latest code only.</> :
            'If you lost your device, forgot your password or need a new invitation, contact your access administrator.'} Never share your sign-in codes.</p>
        </details>
        </>}
        <PrivacyHelp/>
      </div>
    </div>
  </main>
}

const changes = {
  revoke: {
    label: 'Revoke sessions',
    detail: 'Sign this person out on all devices. They can sign in again with their existing password and authenticator.',
  },
  reset: {
    label: 'Reset access',
    detail: 'Revoke all sessions, credentials and previous invitations. You will get a new code to give to the account holder after verifying their identity.',
  },
  disable: {
    label: 'Disable account',
    detail: 'End all sessions and block sign-in. To regain access, this person will need a new invitation. Their audit history will remain.',
  },
}

function InviteFields({initial}:{initial?:User['role']}) {
  const [role,selectRole] = useState<User['role'] | ''>(initial||'')
  const country = !role || ['National','Auditor','Admin'].includes(role)
  return <>
    <label className="ba-field">Full name
      <input name="name" required maxLength={100} autoComplete="off" placeholder="Officer’s full name"/>
    </label>
    <label className="ba-field">Work email
      <input name="email" type="email" required maxLength={254} autoComplete="off" spellCheck={false}
        placeholder="name@department.gov.in"/>
    </label>
    <label className="ba-field">Role
      <select name="role" value={role} required onChange={e=>selectRole(e.target.value as User['role'])}>
        <option value="" disabled>Choose a role</option>
        {Object.entries(roles).map(([key,label])=><option key={key} value={key}>{label}</option>)}
      </select>
      {role && <small aria-live="polite">{descriptions[role]}</small>}
    </label>
    {!country && <>
      <label className="ba-field">State or union territory
        <select required name="state" defaultValue="">
          <option value="" disabled>Choose a state or union territory</option>
          {states.map(state=><option key={state}>{state}</option>)}
        </select>
      </label>
      {role !== 'State' && <label className="ba-field">District
        <input required name="district" maxLength={100} autoComplete="off" placeholder="District as recorded in the register"/>
      </label>}
      {role === 'Agency' && <label className="ba-field">Requiring agency
        <input required name="agency" maxLength={200} autoComplete="off" placeholder="Registered agency name"/>
      </label>}
    </>}
  </>
}

function Receipt({invite,close}:{invite: Invitation; close:()=>void}) {
  const [copied,setCopied] = useState('')
  const [shown,reveal] = useState(false)
  useMaskOnLeave(()=>reveal(false))
  const token = useRef<HTMLInputElement>(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(invite.token)
      setCopied('Copied')
    } catch {
      token.current?.focus()
      token.current?.select()
      setCopied('Code selected. Copy it manually.')
    }
  }
  return <div className="ba-receipt">
    <p>Send this one-time code privately to <strong>{invite.email}</strong>. It expires in 24 hours and cannot be viewed again after you close this window.</p>
    <div className="ba-field">
      <label htmlFor="ba-receipt-code">Invitation code</label>
      <span className="ba-input" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))reveal(false)}}>
        <input id="ba-receipt-code" ref={token} type={shown?'text':'password'} readOnly value={invite.token}
          onFocus={e=>e.currentTarget.select()} spellCheck={false} autoComplete="off"/>
        <button type="button" aria-label={shown?'Hide invitation code':'Show invitation code'} onClick={()=>reveal(!shown)}>
          {shown?<EyeOff size={18}/>:<Eye size={18}/>}
        </button>
      </span>
    </div>
    <button type="button" className="ba-btn" onClick={copy}>{copied==='Copied' ? <Check size={16}/> : <Copy size={16}/>}
      <span aria-live="polite">{copied || 'Copy code'}</span>
    </button>
    <p>Ask them to open BhumiSetu, choose <strong>Activate account</strong> and link their authenticator app.</p>
    <button type="button" className="ba-btn ba-primary" onClick={close}>Done</button>
  </div>
}

function AdminDialog({initial, close, changed}: {
  initial: Panel
  close: () => void
  changed: (message: string) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [panel,show] = useState<Panel>(initial)
  const [pending,busy] = useState(false)
  const [error,setError] = useState('')
  const {page} = panel
  const staff = 'staff' in panel ? panel.staff : null
  const change = page === 'disable' || page === 'reset' || page === 'revoke' ? changes[page] : null
  useEffect(()=>{
    const modal = dialog.current!
    modal.showModal()
    return ()=>modal.close()
  },[])
  useEffect(()=>{ heading.current?.focus() },[page])
  function back() {
    if (pending) return
    if (staff && change) {
      setError('')
      show({page:'manage',staff})
    } else close()
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (pending || page === 'manage' || page === 'receipt') return
    const f = new FormData(e.currentTarget)
    const field = (k:string)=> String(f.get(k)??'').trim()
    busy(true)
    setError('')
    try {
      if (page === 'invite' || page === 'reset') {
        const email = staff?.email ?? field('email')
        const {token} = await authRequest<{token:string}>(page, staff ? {id:staff.id} : {
          name:field('name'), email, role:field('role'), state:field('state'),
          district:field('district'), agency:field('agency'),
        })
        show({page:'receipt',invite:{email, token}})
        changed('')
      } else if (staff) {
        await authRequest(page,{id:staff.id})
        changed(staff.name+(page==='revoke' ? ' was signed out on all devices.' : ' no longer has access.'))
        close()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update access. Please try again.')
    } finally { busy(false) }
  }
  return <dialog className="ba-dialog" ref={dialog} aria-labelledby="ba-dialog-title"
    onCancel={e=>{e.preventDefault(); if(page!=='receipt') back()}}>
    <div className="ba-dhead">
      <h2 id="ba-dialog-title" ref={heading} tabIndex={-1}>{page === 'invite' ? 'Invite staff' :
        page === 'receipt' ? 'Invitation ready' : page === 'manage' ? 'Manage account' : change?.label}</h2>
      {page !== 'receipt' && <button className="ba-icon" disabled={pending} type="button"
        onClick={close} aria-label="Close dialog"><X size={20}/></button>}
    </div>
    {staff && <div className="ba-account">
      <strong>{staff.name}</strong><span>{staff.email}</span><span>{roles[staff.role]} · {scope(staff)}</span>
    </div>}
    {panel.page === 'receipt' ? <Receipt invite={panel.invite} close={close}/> :
      page === 'manage' && staff ? <div className="ba-choices">
        {(['revoke','reset','disable'] as Change[]).filter(k=>k!=='revoke'||staff.status==='active').map(k=>
          <button key={k} className={k==='disable'?'ba-danger':''} type="button" onClick={()=>show({page:k,staff})}>
            {changes[k].label}<ChevronRight size={18}/>
          </button>)}
      </div> : <form onSubmit={submit} aria-busy={pending}>
        {panel.page==='invite' ? <InviteFields initial={panel.role}/> : <p>{change?.detail}</p>}
        <Message text={error}/>
        <div className="ba-foot">
          <button className="ba-btn" type="button" disabled={pending} onClick={back}>Cancel</button>
          <button className={'ba-btn '+(page==='disable'?'ba-delete':'ba-primary')} disabled={pending}>
            {pending ? 'Please wait…' : page==='invite' ? 'Create invitation' : change?.label}
          </button>
        </div>
      </form>}
  </dialog>
}

function StaffRow({staff,me,manage,now}:{staff:Staff;me:boolean;manage:()=>void;now:number}) {
  return <tr>
    <td><div className="ba-person">
      <span className="ba-initials" aria-hidden="true">{staff.name.split(/\s+/).slice(0,2).map(word=>word.slice(0,1)).join('')}</span>
      <div><strong>{staff.name}{me && ' (you)'}</strong><small>{staff.email}</small></div>
    </div></td>
    <td data-label="Role">{roles[staff.role]}</td>
    <td data-label="Jurisdiction">{scope(staff)}</td>
    <td data-label="Status"><span className={'ba-status ba-'+statusAt(staff,now)}>{statusLabels[statusAt(staff,now)]}</span>
      {staff.status==='pending'&&<small>{staff.inviteExpiresAt&&staff.inviteExpiresAt>now?'Expires '+new Date(staff.inviteExpiresAt).toLocaleString():'Use Manage → Reset access'}</small>}</td>
    <td>{!me && staff.status!=='disabled' && <button className="ba-link" onClick={manage}
      aria-label={'Manage '+staff.name}>Manage <ChevronRight size={16}/></button>}</td>
  </tr>
}

function Administration({user,logout}: {user:User;logout: Props['logout']}) {
  const now=useExpiryClock()
  const [users,setUsers] = useState<Staff[]>([])
  const [events,setEvents] = useState<AuditEvent[]>([])
  const [error,setError] = useState('')
  const [message,setMessage] = useState('')
  const [loading,setLoading] = useState(true)
  const [audit,setAudit] = useState(false)
  const [panel,setPanel] = useState<Panel>()
  const [query,setQuery] = useState('')
  const [status,setStatus] = useState('')
  const [offset,setOffset] = useState(0)
  const search=useRef<HTMLInputElement>(null)
  const version = useRef(0)
  const load = useCallback(async (showAudit:boolean) => {
    const request = ++version.current
    try {
      if (showAudit) {
        const data = await authRequest<{events:AuditEvent[]}>('audit')
        if (request===version.current) setEvents(data.events)
      } else {
        const data = await authRequest<{users:Staff[]}>('users')
        if (request===version.current) setUsers(data.users)
      }
    } catch (err) {
      if (request===version.current) setError(err instanceof Error ? err.message : 'Unable to load records. Please refresh.')
    } finally {
      if (request===version.current) setLoading(false)
    }
  },[])
  useEffect(()=>{
    document.title = 'Access administration · BhumiSetu'
    // Avoid making a second account-list request during a Strict Mode remount.
    const timer = setTimeout(()=>void load(false),0)
    return ()=>clearTimeout(timer)
  },[load])
  function refresh(value:boolean) {
    setError('');setLoading(true)
    void load(value)
  }
  function select(value:boolean) {
    setAudit(value);setQuery('');setStatus('');setOffset(0);setMessage('')
    refresh(value)
  }
  const matches = (...values:(string|null)[])=>values.join(' ').toLowerCase().includes(query.trim().toLowerCase())
  const accounts = users.filter(u=>(!status||statusAt(u,now)===status)&&matches(u.name,u.email,roles[u.role],scope(u)))
  function review(filter:'pending'|'expired'|'audit') {
    select(filter==='audit')
    if(filter!=='audit')setStatus(filter)
    search.current?.focus()
  }
  const log = events.filter(e=>matches(e.actor,e.action,e.project,e.at))
  const count = audit ? log.length : accounts.length
  const pos = offset>=count ? 0 : offset
  const pageSize = 12
  const invite=(role?:User['role'])=>{setMessage('');setPanel({page:'invite',role})}
  return <div className="ba ba-admin">
    <header><div className="ba-wrap ba-top">
      <Brand/>
      <div className="ba-current"><strong>{user.name}</strong><small>{user.email}</small></div>
      <button type="button" className="ba-btn" onClick={()=>logout()}><LogOut size={16}/>Sign out</button>
    </div></header>
    <main className="ba-wrap">
      <div className="ba-lead">
        <div><div className="ba-eyebrow"><ShieldCheck size={17}/>Administrator</div>
          <h1>Access administration</h1>
          <p>Invite staff, assign jurisdictions and review activity.</p></div>
        <button className="ba-btn ba-primary" onClick={()=>invite()}><UserPlus size={18}/>Invite staff</button>
      </div>
      <Message text={message} error={false}/>
      <section className="ba-tasks" aria-label="Administrator work">
        <button type="button" aria-controls="ba-activity" onClick={()=>review('pending')}>
          <span className="ba-tally">{loading&&!users.length?'…':users.filter(u=>statusAt(u,now)==='pending').length}</span>
          <span><strong>Pending invitations</strong><small>Check roles and jurisdictions</small></span><ChevronRight size={16}/>
        </button>
        <button type="button" aria-controls="ba-activity" onClick={()=>review('expired')}>
          <span className="ba-tally ba-expired">{loading&&!users.length?'…':users.filter(u=>statusAt(u,now)==='expired').length}</span>
          <span><strong>Expired invitations</strong><small>Verify identity before resetting</small></span><ChevronRight size={16}/>
        </button>
        <button type="button" aria-controls="ba-activity" onClick={()=>review('audit')}>
          <span className="ba-tally"><ShieldCheck size={20}/></span>
          <span><strong>Review activity</strong><small>Check access and account changes</small></span><ChevronRight size={16}/>
        </button>
      </section>
      <details className="ba-guide">
        <summary>Who can create a project or survey land?</summary>
        <p>Invite separate staff for the same state and district. The project agency submits the proposal. The collector approves it and can assign parcels to a field surveyor. Administrators manage access only.</p>
        <ul>
          {(Object.keys(roles) as User['role'][]).map(role=><li key={role}>
            <div><strong>{roles[role]}</strong><small>{descriptions[role]}</small></div>
            <button type="button" className="ba-link" aria-label={'Invite '+roles[role]} onClick={()=>invite(role)}>
              Invite<UserPlus size={16}/>
            </button>
          </li>)}
        </ul>
      </details>
      <section id="ba-activity" className="ba-list" aria-label="Staff and activity">
        <div className="ba-tabs">
          <button aria-pressed={!audit} onClick={()=>select(false)}><UsersRound size={17}/>Staff</button>
          <button aria-pressed={audit} onClick={()=>select(true)}><ClipboardList size={17}/>Audit log</button>
          <button className="ba-icon" disabled={loading} onClick={()=>refresh(audit)} title="Refresh" aria-label="Refresh"><RefreshCw size={17}/></button>
        </div>
        <div className="ba-tools">
          <label className="ba-input"><Search size={17}/>
            <input type="search" ref={search} value={query} placeholder={audit?'Search activity':'Search staff, roles or jurisdictions'}
              aria-label={audit?'Search activity':'Search staff'} onChange={e=>{setQuery(e.target.value);setOffset(0)}}/>
          </label>
          {!audit && <select value={status} aria-label="Filter by status" onChange={e=>{setStatus(e.target.value);setOffset(0)}}>
            <option value="">All statuses</option>{Object.entries(statusLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}
          </select>}
        </div>
        <Message text={error}/>
        {loading ? <p className="ba-empty" role="status">Loading…</p> : error ? null :
          count === 0 ? <p className="ba-empty" role="status">{status||query ? 'No matching records.' : audit?'No activity yet.':'No staff yet.'}</p> :
            audit ? <table className="ba-log" aria-label="Recent activity">
              <thead><tr><th>Recorded at (IST)</th><th>Actor</th><th>Event</th><th>Project</th></tr></thead>
              <tbody>{log.slice(pos,pos+pageSize).map((e,i)=><tr key={pos+i}>
                <td><time dateTime={e.at}>{new Date(e.at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'medium',timeZone:'Asia/Kolkata'})}</time></td>
                <td data-label="Actor">{e.actor || '—'}</td><td data-label="Event">{e.action}</td>
                <td data-label="Project">{e.project || '—'}</td>
              </tr>)}</tbody>
            </table> : <table className="ba-roster" aria-label="Staff accounts">
              <thead><tr><th>Name and email</th><th>Role</th><th>Jurisdiction</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
              <tbody>{accounts.slice(pos,pos+pageSize).map(staff=>
                <StaffRow key={staff.id} staff={staff} now={now} me={staff.id===user.id} manage={()=>{setMessage('');setPanel({page:'manage',staff})}}/>)}</tbody>
            </table>}
        {!error && !loading && count>0 && <div className="ba-pages">
          <span aria-live="polite">{pos+1}–{Math.min(pos+pageSize,count)} of {count} {audit?'recent events':'accounts'}</span>
          <button className="ba-icon" disabled={!pos} aria-label="Previous page" onClick={()=>setOffset(pos-pageSize)}><ChevronLeft size={17}/></button>
          <button className="ba-icon" disabled={pos+pageSize>=count} aria-label="Next page" onClick={()=>setOffset(pos+pageSize)}><ChevronRight size={17}/></button>
        </div>}
      </section>
      <footer><span>Signed in as <strong>{user.email}</strong></span><PrivacyHelp/>
        <button className="ba-link" onClick={()=>logout(true)}>Sign out on all devices</button></footer>
    </main>
    {panel && <AdminDialog initial={panel} close={()=>setPanel(undefined)} changed={msg=>{select(false);setMessage(msg)}}/>}
  </div>
}

export default function Access(props: Props) {
  return props.session.user?.role === 'Admin' ?
    <Administration user={props.session.user} logout={props.logout}/> : <SignIn {...props}/>
}
