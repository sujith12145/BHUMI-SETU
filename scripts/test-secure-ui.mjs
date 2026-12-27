// Browser integration of the built application with a fresh encrypted test DB.
// No enrolment material should be printed, persisted in screenshots or sent off-device.
import { randomBytes,randomUUID } from 'node:crypto'
import { generateSync } from 'otplib'
import { spawn } from 'node:child_process'
import { statSync,mkdtempSync,writeFileSync,unlinkSync,rmdirSync,existsSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { once } from 'node:events'
import assert from 'node:assert/strict'
import { createRegisterMiddleware } from '../backend/register/index.mjs'
const supplied=process.env.BHUMI_PLAYWRIGHT_PATH
const {chromium}=await import(supplied?pathToFileURL(statSync(supplied).isDirectory()?resolve(supplied,'index.mjs'):supplied).href:'playwright')
const tmp=mkdtempSync(join(tmpdir(),'bhumi-ui-'))
const dbPath=join(tmp,'register.sqlite'),path=join(tmp,'test.key'),key=randomBytes(32)
writeFileSync(path,key.toString('base64'),{mode:0o600})
const fixture=createRegisterMiddleware({dbPath,key})
const setup=fixture.bootstrap()
fixture.close()
const probe=createServer()
probe.listen(0,'127.0.0.1')
await once(probe,'listening')
const port=probe.address().port
probe.close()
await once(probe,'close')
const origin='http://127.0.0.1:'+port
const server=spawn(process.execPath,['backend/server.mjs'],{windowsHide:true,
  env:{...process.env,BHUMI_DB_PATH:dbPath,BHUMI_PORT:String(port),BHUMI_KEY_FILE:path,
    BHUMI_TRUST_FILE:'',BHUMI_ALERT_URL:'',NODE_ENV:'test'}})
let browser
try{
  server.stderr.on('data',d=>console.error(d.toString()))
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server closed early')})])
  const response=await fetch(origin+'/?classic=1')
  assert.equal(response.status,200)
  assert.match(response.headers.get('content-security-policy'),/frame-ancestors 'none'/)
  for(const p of ['/backend/server.mjs','/.local-data/staff.sqlite','/package.json'])assert.equal((await fetch(origin+p)).status,404)
  browser=await chromium.launch({headless:true,executablePath:process.env.BHUMI_CHROME_PATH})
  const page=await browser.newPage({viewport:{width:1440,height:920}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Content Security Policy'))errors.push(m.text().slice(0,160))})
  page.setDefaultTimeout(12000)
  const label=name=>page.getByLabel(name).first()
  const button=name=>page.getByRole('button',{name,exact:true})
  const click=name=>button(name).click()
  const field=name=>page.locator('[name="'+name+'"]')
  const width=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth))
  await page.goto(origin+'/?classic=1')
  await field('token').waitFor()
  await width()
  const capture=async name=>{
    if(process.env.BHUMI_UI_PREVIEW)await page.screenshot({path:join(process.env.BHUMI_UI_PREVIEW,name+'.png')})
  }
  await capture('setup')
  await field('token').fill('123456')
  await click('Continue')
  await page.getByText(/six-digit authenticator code is used/).waitFor()
  await field('token').fill('A'.repeat(43))
  await click('Continue')
  await page.getByText(/does not match the latest administrator/).waitFor()
  await click('Pair this browser')
  await page.locator('.ba-ticket strong').waitFor()
  await width()
  await click('Cancel pairing')
  await click('Pair this browser')
  const pairCode=await page.locator('.ba-ticket strong').textContent()
  const operator=createRegisterMiddleware({dbPath,key,localPairing:true})
  try{
    assert.equal(operator.setupInfo().setupExpiresAt,setup.expiresAt)
    operator.approvePair(pairCode)
  }finally{operator.close()}
  async function activate(token) {
    if(token){
      await field('token').fill(token)
      await click('Continue')
    }
    await page.locator('.ba-pair code').waitFor({state:'attached'})
    const secret=await page.locator('.ba-pair code').textContent()
    const password='Fixture account '+randomUUID()
    const clock=page.locator('.ba-clock')
    await clock.getByText(/\d{2}:\d{2}:\d{2} IST/).waitFor()
    await clock.getByText(/Sync now/).waitFor()
    await width()
    if(!token){
      // Exercise clock diagnostics with an isolated response. The server
      // still verifies all submitted codes against its own clock.
      const clockPath='**/api/auth/time'
      await page.route(clockPath,route=>route.fulfill({json:{serverTime:Date.now()-90000}}))
      await click('Recheck server time')
      await clock.getByText(/differ by over 15 seconds/).waitFor()
      await page.unroute(clockPath)
      await click('Recheck server time')
      await clock.getByText(/differ by over 15 seconds/).waitFor({state:'detached'})
      await field('password').fill('14 characters!')
      await page.getByText(/Add 1 more character/).waitFor()
      await click('Show password')
      await page.locator('.ba-pair').waitFor({state:'detached'})
      await button('Show setup QR code').waitFor()
      await field('code').focus()
      assert.equal(await field('password').getAttribute('type'),'password')
      await field('password').fill(password)
      const epoch=Math.floor(Date.now()/1000)
      const used=new Set([-30,0,30,60].map(offset=>generateSync({secret,epoch:epoch+offset})))
      let invalid='000000'
      while(used.has(invalid))invalid=String(Number(invalid)+1).padStart(6,'0')
      await field('code').fill(invalid)
      await click('Activate and sign in')
      await page.getByRole('alert').getByText(/That code did not match/).waitFor()
      assert.ok((await field('code').inputValue()).length===0)
    }
    await field('password').fill(password)
    const fresh=generateSync({secret})
    await field('code').fill(fresh.slice(0,3)+' '+fresh.slice(3))
    await page.getByRole('alert').waitFor({state:'detached'})
    assert.ok((await field('code').inputValue()).length===6)
    await click('Activate and sign in')
    return {secret,password}
  }
  const admin=await activate()
  await button('Invite staff').waitFor()
  await capture('admin')
  await click('Invite staff')
  await field('name').fill('Agency user')
  await field('email').fill('agency@example.test')
  await field('role').selectOption('Agency')
  await field('state').selectOption('Gujarat')
  await field('district').fill('Anand')
  await field('agency').fill('Example board')
  await click('Create invitation')
  const invitation=await label('Invitation code').inputValue()
  await click('Done')
  await click('Sign out')
  await field('email').waitFor()
  await capture('login')
  await page.setViewportSize({width:390,height:844})
  await width()
  await capture('mobile-login')
  await click('Activate account')
  await activate(invitation)
  await click('New proposal')
  assert.equal(await label('Requiring agency').inputValue(),'Example board')
  assert.equal(await label('District').inputValue(),'Anand')
  await label('Project name').fill('Irrigation test')
  await label('Sector').selectOption('Irrigation')
  await label('Project purpose').fill('Irrigation')
  await label('Target date').fill('2099-01-01')
  await width()
  await click('Continue')
  await label('Village').fill('Test')
  await label('Survey number').fill('AA14')
  await label('Area (ha)').fill('12.34')
  await click('Continue')
  await page.locator('input[type=file]').setInputFiles({name:'Plan.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 fictional')})
  await page.locator('.cw-attached').waitFor()
  await click('Submit proposal')
  await page.waitForURL(/#case\//)
  await width()
  await page.reload()
  await page.getByText('Irrigation test',{exact:true}).first().waitFor()
  assert.equal(await page.getByText('Switch to Collector',{exact:true}).count(),0)
  await page.setViewportSize({width:1280,height:850})
  await click('Deadlines')
  await click('Reports')
  await click('Save view')
  await label('Report name').fill('My district')
  await click('Save')
  await page.getByRole('heading',{name:'My district'}).waitFor()
  await page.reload()
  await label('Saved views').selectOption({label:'My district'})
  await click('Account and sign out')
  await click('Sign out')
  await field('email').waitFor()
  await field('email').fill('admin@bhumi.local')
  await field('password').fill(admin.password)
  // Activation consumed its 30-second step. Do not reuse a code.
  await new Promise(resolve=>setTimeout(resolve,30500-Date.now()%30000))
  await field('code').fill(generateSync({secret:admin.secret}))
  await click('Sign in')
  await button('Invite staff').waitFor()
  await click('Sign out')
  await field('email').waitFor()
  await page.goto(origin+'/?public=1')
  await page.getByRole('heading').first().waitFor()
  assert.equal(await page.getByText('Irrigation test',{exact:true}).count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS secure browser activation, invitation, signed-in agency submission, mobile layout, report persistence, password + TOTP, sign-out and public view')
}finally{
  await browser?.close()
  if(server.exitCode===null){server.kill();await once(server,'exit')}
  for(const file of [path,dbPath,dbPath+'-shm',dbPath+'-wal'])if(existsSync(file))unlinkSync(file)
  rmdirSync(tmp)
}
