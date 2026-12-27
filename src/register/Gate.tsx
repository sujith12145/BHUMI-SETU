import {useEffect,useState} from 'react'
import Access from './Access'
import {authRequest, endSession, currentUser, remember, signedOut, type Session} from './session'
import Register from './Register'
const sync='bhumi.account-change'
function clearLocation(){history.replaceState(null,'',location.pathname)}
export function Gate(){
  const [state,setState]=useState<Session>()
  const [failure,setFailure]=useState('')
  const [attempt,retry]=useState(0)
  useEffect(()=>{
    let cancelled=false
    authRequest<Session>('session').then(s=>{
      if(!cancelled){remember(s);setState(s)}
    }).catch(()=>{if(!cancelled)setFailure('The sign-in service is unavailable. Check the connection and retry.')})
    return ()=>{cancelled=true}
  },[attempt])
  useEffect(()=>{
    const clear=()=>{clearLocation();setState(signedOut)}
    const changed=(e:StorageEvent)=>{if(e.key===sync){endSession();location.reload()}}
    const restored=(e:PageTransitionEvent)=>{if(e.persisted)location.reload()}
    window.addEventListener('pageshow',restored)
    window.addEventListener('storage',changed)
    window.addEventListener('bhumi:ended',clear)
    return ()=>{window.removeEventListener('storage',changed);window.removeEventListener('pageshow',restored);window.removeEventListener('bhumi:ended',clear)}
  },[])
  useEffect(()=>{
    if(!state?.user)return
    let alive=true,active=false,checking=false
    const expire=window.setTimeout(()=>endSession(),Math.max(0,state.expiresAt-Date.now()))
    function mark(){active=true}
    async function tick(){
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
    return ()=>{alive=false;clearInterval(timer);clearTimeout(expire);window.removeEventListener('pointerdown',mark);window.removeEventListener('keydown',mark);window.removeEventListener('focus',tick)}
  },[state])
  function announce(){try{localStorage.setItem(sync,crypto.randomUUID())}catch{ /* other tabs also check the server */ }}
  function login(s:Session){clearLocation();remember(s);setState(s);setFailure('');announce()}
  async function logout(all=false){
    try{await authRequest(all?'logout-all':'logout',{});endSession();announce()}
    catch{if(currentUser())setFailure('Sign-out could not be confirmed. Reconnect and retry.')}
  }
  if(failure)return <main className="bs-gate" role="alert">{failure}
    <button onClick={()=>{setFailure('');if(currentUser())void logout(true);else retry(n=>n+1)}}>{currentUser()?'Retry sign-out on all devices':'Retry'}</button></main>
  if(!state)return <main className="bs-gate" role="status">Opening BhumiSetu…</main>
  if(!state.user||state.user.role==='Admin')return <Access session={state} onSession={login} logout={logout}/>
  return <Register key={state.user.id} logout={logout}/>
}
