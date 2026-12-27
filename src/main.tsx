import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { isDemo } from './register/session'
import { Gate } from './register/Gate'
import { PublicBulletin } from './register/Services'
import Register from './register/Register'
import { ErrorBoundary } from './components/common/ErrorBoundary'

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch(()=>console.warn('Offline shell unavailable.'))
  })
}
const publicView=new URLSearchParams(location.search).get('public')==='1'
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary fallbackTitle="Land register" onGoBack={()=>location.assign('/')}>
      {isDemo()?<Register/>:publicView?<PublicBulletin/>:<Gate/>}
    </ErrorBoundary>
  </StrictMode>,
)

