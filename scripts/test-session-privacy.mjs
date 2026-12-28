// One disposable register, two tabs, no external accounts or persisted credentials.
import assert from 'node:assert/strict'
import {randomBytes, randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:http'
import {extname,join} from 'node:path'
import {generateSync} from 'otplib'
import {chromium} from 'playwright'
import {createRegisterMiddleware} from '../backend/register/index.mjs'

const built='dist'
const app=createRegisterMiddleware({dbPath:':memory:',key:randomBytes(32)})
const admin=app.bootstrap('Synthetic administrator','admin@example.test')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const server=createServer((req,res)=>app(req,res,()=>{
  const path=req.url.split('?')[0]
  const file=path==='/'?'index.html':path.slice(1)
  if(!/^(assets\/[\w.-]+|index\.html|manifest\.json|favicon\.svg)$/.test(file)){
    res.writeHead(404);res.end();return
  }
  res.setHeader('Content-Type',types[extname(file)]||'application/octet-stream')
  res.end(readFileSync(join(built,file)))
}))
let browser
try{
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  const origin='http://127.0.0.1:'+server.address().port
  browser=await chromium.launch({headless:true,executablePath:process.env.BHUMI_CHROME_PATH})
  const context=await browser.newContext({serviceWorkers:'block'})
  context.setDefaultTimeout(12000)
  const requests=[],errors=[]
  context.on('page',p=>p.on('pageerror',()=>errors.push('Unexpected browser error')))
  await context.route('**/*',route=>{
    const url=new URL(route.request().url())
    if(url.origin!==origin)return route.abort()
    if(url.pathname.startsWith('/api/auth/logout'))requests.push(url.pathname)
    return route.continue()
  })
  const button=(p,name)=>p.getByRole('button',{name,exact:true})
  const field=(p,name)=>p.locator('input[name='+name+']')
  const tab=async()=>{
    const page=await context.newPage()
    await page.goto(origin)
    return page
  }
  async function activate(p,invitation){
    await field(p,'token').fill(invitation)
    await button(p,'Continue').click()
    const secret=await p.locator('.ba-pair code').textContent()
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
    await button(p,'Show setup QR code').waitFor()
    assert.equal(await p.locator('.ba-pair').count(),0)
    await field(p,'password').fill(randomUUID())
    await button(p,'Show password').click()
    await p.evaluate(()=>window.dispatchEvent(new Event('blur')))
    await button(p,'Show password').waitFor()
    assert.equal(await field(p,'code').getAttribute('type'),'password')
    await field(p,'code').fill(generateSync({secret}))
    await button(p,'Activate and sign in').click()
  }
  const page=await tab()
  await activate(page,admin.token)
  await button(page,'Invite staff').click()
  await field(page,'name').fill('Synthetic officer')
  await field(page,'email').fill('agency@example.test')
  await page.locator('[name=role]').selectOption('Agency')
  await page.locator('[name=state]').selectOption('Gujarat')
  await field(page,'district').fill('Anand')
  await field(page,'agency').fill('Test board')
  await button(page,'Create invitation').click()
  const token=await page.getByLabel('Invitation code',{exact:true}).inputValue()
  await button(page,'Show invitation code').click()
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
  await button(page,'Show invitation code').waitFor()
  await button(page,'Done').click()
  const sibling=await tab()
  await button(sibling,'Invite staff').waitFor()
  await sibling.evaluate(()=>location.hash='case/synthetic-case')
  // The service cannot complete the sign-out. Both tabs must immediately
  // conceal the register, including after a refresh on the original tab.
  await page.route('**/api/auth/logout',route=>route.abort(),{times:1})
  await button(page,'Sign out').click()
  await button(page,'Retry sign-out').waitFor()
  await field(sibling,'email').waitFor()
  assert.equal(new URL(sibling.url()).hash,'')
  assert.equal(await sibling.getByText('Synthetic officer',{exact:true}).count(),0)
  await page.reload()
  await button(page,'Retry sign-out').waitFor()
  assert.equal(await button(page,'Invite staff').count(),0)
  await button(page,'Retry sign-out').click()
  await field(page,'email').waitFor()
  assert.deepEqual(requests,['/api/auth/logout'])
  // A successful sign-in elsewhere must not attach the new user to this tab.
  await field(page,'email').fill('previous@example.test')
  await button(sibling,'Activate account').click()
  await activate(sibling,token)
  await button(sibling,'New proposal').waitFor()
  await page.waitForFunction(()=>document.querySelector('input[name=email]')?.value==='')
  assert.equal(await button(page,'New proposal').count(),0)
  await button(sibling,'New proposal').click()
  await sibling.getByLabel('Project name').fill('Private draft example')
  await context.setOffline(true)
  // Model a suspended device waking after the idle deadline, before a delayed
  // timeout or network request has had a chance to complete.
  await sibling.evaluate(()=>{
    const future=Date.now()+31*60000
    Date.now=()=>future
    window.dispatchEvent(new Event('focus'))
  })
  await field(sibling,'email').waitFor()
  assert.equal(new URL(sibling.url()).hash,'')
  assert.equal(await sibling.getByLabel('Project name').count(),0)
  assert.ok(await sibling.evaluate(()=>{
    const stored=JSON.stringify([localStorage,sessionStorage])
    return !/Private draft example|example\.test|Synthetic officer|Test board/.test(stored)
  }))
  assert.deepEqual(errors,[])
  console.log('PASS credential masking, cross-tab privacy, interrupted sign-out, single-device retry and offline expiry')
}finally{
  await browser?.close()
  await new Promise(resolve=>server.close(resolve))
  app.close()
}
