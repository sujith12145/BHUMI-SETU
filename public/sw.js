// Only the app shell is shared across offline sessions. The register owns its
// scoped field cache and handles writes after reconnecting to the server.
const cacheName='bhumi-setu-shell-v4'
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const c=await caches.open(cacheName)
  const response=await fetch('/index.html',{cache:'reload'})
  if(!response.ok) throw new Error('Unable to install the application shell')
  const html=await response.clone().text()
  const urls=Array.from(html.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g),m=>m[1])
  await c.addAll([...urls,'/manifest.json','/favicon.svg'])
  await c.put('/index.html',response)
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith('bhumi-setu-')&&key!==cacheName)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url)
  if(url.origin!==location.origin || req.method!=='GET')return
  if(req.mode==='navigate'&&['/','/index.html'].includes(url.pathname)){
    event.respondWith(fetch(req).catch(()=>caches.match('/index.html')))
    return
  }
  if(!url.pathname.startsWith('/assets/')&& !['/manifest.json','/favicon.svg'].includes(url.pathname))return
  event.respondWith((async()=>{
    const c=await caches.open(cacheName)
    const hit=await c.match(req)
    if(hit)return hit
    const res=await fetch(req)
    if(res.ok && !res.headers.get('Content-Type')?.includes('text/html'))await c.put(req,res.clone())
    return res
  })())
})
