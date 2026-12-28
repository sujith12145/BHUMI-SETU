import {useEffect,useState} from 'react'
import Access from './Access'
import {authRequest, endSession, currentUser, remember, sessionSignal, signedOut, stopSessionRequests, type Session} from './session'
import Register from './Register'
const sync='bhumi.account-change'
const pending='bhumi.pending-signout'
const failedLogout='Sign-out could not be confirmed. Reconnect and retry.'
// A failed sign-out must keep the matching session covered on refresh, without
// ever writing the cookie, CSRF token, account ID or staff profile to storage.
async function fingerprint(s:Session){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('signout:'+s.csrf))
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
}
function announce(){
  try{localStorage.setItem(sync,crypto.randomUUID())}
  catch{
    try{
      const channel=new BroadcastChannel(sync)
      channel.postMessage('changed')
      channel.close()
    }catch{ /* Focus and heartbeat checks remain available. */ }
  }
}
function clearLocation(){
  document.title='BhumiSetu'
  history.replaceState(null,'',location.pathname)
}
export function Gate(){
  const [state,setState]=useState<Session>()
  const [failure,setFailure]=useState('')
  const [signingOut,setSigningOut]=useState<boolean>()
  const [generation,resetForms]=useState(0)
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    let cancelled=false
    const signal=sessionSignal()
    authRequest<Session>('session').then(async s=>{
      let lock:string|null=null
      try{lock=localStorage.getItem(pending)}catch{ /* Private storage unavailable. */ }
      const blocked=s.user&&lock&&lock.split(':')[1]===await fingerprint(s)
      if(cancelled||signal.aborted)return
      if(!s.user||blocked)clearLocation()
      if(blocked){
        setSigningOut(lock?.startsWith('all:')===true)
        setFailure(failedLogout)
      }
      remember(s)
      setState(s)
    }).catch(()=>{if(!cancelled&&!signal.aborted)setFailure('The sign-in service is unavailable. Check the connection and retry.')})
    return ()=>{cancelled=true}
  },[attempt])
  useEffect(()=>{
    const clear=()=>{
      clearLocation()
      setState(signedOut)
      setSigningOut(undefined)
      setFailure('')
      resetForms(n=>n+1)
    }
    // Do not automatically load the next officer's account in older tabs.
    const changed=(e:StorageEvent)=>{if(e.key===sync)endSession()}
    let channel:BroadcastChannel|undefined
    try{channel=new BroadcastChannel(sync);channel.onmessage=endSession}catch{ /* Use storage events. */ }
    const cover=()=>{document.documentElement.style.visibility='hidden'}
    const restored=(e:PageTransitionEvent)=>{if(e.persisted)location.reload()}
    window.addEventListener('pagehide',cover)
    window.addEventListener('pageshow',restored)
    window.addEventListener('storage',changed)
    window.addEventListener('bhumi:ended',clear)
    return ()=>{
      channel?.close()
      window.removeEventListener('pagehide',cover)
      window.removeEventListener('storage',changed)
      window.removeEventListener('pageshow',restored)
      window.removeEventListener('bhumi:ended',clear)
    }
  },[])
  useEffect(()=>{
    if(!state?.user)return
    let alive=true,active=false,checking=false
    const expire=window.setTimeout(()=>endSession(),Math.max(0,state.expiresAt-Date.now()))
    function mark(){active=true}
    async function tick(){
      if(!alive||!currentUser())return
      if(Date.now()>=state!.expiresAt){endSession();return}
      if(signingOut!==undefined)return
      if(checking||document.hidden||!navigator.onLine)return
      checking=true
      const touch=active
      active=false
      try{
        const next=await authRequest<Session>(touch?'touch':'session',touch?{}:undefined)
        if(!alive||!currentUser())return
        if(!next.user||next.user.id!==state?.user?.id||next.csrf!==state.csrf)endSession()
        else if(next.expiresAt!==state.expiresAt){remember(next);setState(next)}
      }catch{if(touch)active=true}
      finally{checking=false}
    }
    const timer=window.setInterval(tick,60000)
    window.addEventListener('pointerdown',mark)
    window.addEventListener('keydown',mark)
    window.addEventListener('focus',tick)
    document.addEventListener('visibilitychange',tick)
    return ()=>{
      alive=false
      clearInterval(timer)
      clearTimeout(expire)
      window.removeEventListener('pointerdown',mark)
      window.removeEventListener('keydown',mark)
      window.removeEventListener('focus',tick)
      document.removeEventListener('visibilitychange',tick)
    }
  },[state,signingOut])
  function login(s:Session){
    try{localStorage.removeItem(pending)}catch{ /* Private storage unavailable. */ }
    clearLocation();remember(s);setState(s);setFailure('');announce()
  }
  async function logout(all=false){
    if(!state?.user)return
    setSigningOut(all)
    clearLocation()
    stopSessionRequests()
    const signal=sessionSignal()
    const stamp=(all?'all:':'here:')+await fingerprint(state)
    if(signal.aborted)return
    try{localStorage.setItem(pending,stamp)}catch{ /* Keep this page covered even without persistence. */ }
    announce()
    try{
      await authRequest(all?'logout-all':'logout',{})
      if(signal.aborted)return
      try{if(localStorage.getItem(pending)===stamp)localStorage.removeItem(pending)}catch{ /* Private storage unavailable. */ }
      endSession()
    }catch{if(!signal.aborted&&currentUser())setFailure(failedLogout)}
  }
  if(failure)return <main className="bs-gate" role="alert">{failure}
    <button onClick={()=>{setFailure('');if(signingOut!==undefined)void logout(signingOut);else retry(n=>n+1)}}>
      {signingOut===undefined?'Retry':signingOut?'Retry sign-out on all devices':'Retry sign-out'}
    </button></main>
  if(signingOut!==undefined)return <main className="bs-gate" role="status">Signing out…</main>
  if(!state)return <main className="bs-gate" role="status">Opening BhumiSetu…</main>
  if(!state.user||state.user.role==='Admin')return <Access key={generation} session={state} onSession={login} logout={logout}/>
  return <Register key={state.user.id} logout={logout}/>
}
