// Use the compiled site and a disposable encrypted register on loopback.
// Logs include rule IDs and CSS selectors only. Never save login fields or QR images.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {randomBytes,randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {mkdtempSync,readdirSync,unlinkSync,rmdirSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {DatabaseSync} from 'node:sqlite'
import {fileURLToPath} from 'node:url'
import {generateSync} from 'otplib'
import {chromium} from 'playwright'
import {createRegisterMiddleware} from '../backend/register/index.mjs'

const shell=fileURLToPath(new URL('../backend/server.mjs',import.meta.url))
const axe=createRequire(import.meta.url).resolve('axe-core/axe.min.js')
const root=mkdtempSync(join(tmpdir(),'bhumi-accessibility-'))
const dbPath=join(root,'test.sqlite'), keyPath=join(root,'test.key'), key=randomBytes(32)
const support='helpdesk@example.test'
const counts={views:0,scans:0,failures:0}
const manual=new Set()
const reviewTargets=new Set()
let server,browser
try{
  writeFileSync(keyPath,key.toString('base64'),{mode:0o600})
  const fixture=createRegisterMiddleware({dbPath,key})
  let token
  try{token=fixture.bootstrap('Test administrator','admin@example.test').token}finally{fixture.close()}
  const probe=createServer().listen(0,'127.0.0.1')
  await once(probe,'listening')
  const port=probe.address().port
  await new Promise(resolve=>probe.close(resolve))
  const origin='http://127.0.0.1:'+port
  server=spawn(process.execPath,[shell],{windowsHide:true,env:{
    PATH:process.env.PATH,SystemRoot:process.env.SystemRoot,NODE_ENV:'test',
    BHUMI_DB_PATH:dbPath,BHUMI_PORT:String(port),BHUMI_KEY_FILE:keyPath,
    BHUMI_SUPPORT_EMAIL:support,BHUMI_OPERATOR_NAME:'Test office',
    BHUMI_RETENTION_NOTICE:'Test retention schedule',
  }})
  server.stderr.pipe(process.stderr)
  await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Temporary server closed early')})])
  browser=await chromium.launch({headless:true,executablePath:process.env.BHUMI_CHROME_PATH})
  const desktop={width:1366,height:820},mobile={width:320,height:740}
  const page=await browser.newPage({viewport:desktop,reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  const errors=[]
  page.on('pageerror',()=>errors.push('Unexpected browser error'))
  page.on('request',request=>{if(!request.url().startsWith(origin+'/')&&!request.url().startsWith('data:'))errors.push('Unexpected external request')})
  await page.addInitScript({path:axe})
  const button=name=>page.getByRole('button',{name,exact:true})
  const field=name=>page.locator('[name="'+name+'"]')
  async function inspect(label){
    counts.views++
    for(const size of [desktop,mobile]){
      await page.setViewportSize(size)
      await page.evaluate(()=>document.fonts.ready)
      const issues=await page.evaluate(async()=>{
        const options={runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}
        const report=await window.axe.run(document,options)
        const overflow=[document.documentElement,...document.querySelectorAll('dialog[open]')]
          .some(el=>el.scrollWidth>el.clientWidth+1)
        return {
          overflow,manual:report.incomplete.map(rule=>[rule.id,rule.nodes.map(node=>node.target)]),
          failures:report.violations.map(rule=>[rule.id,rule.nodes.map(node=>node.target)]),
        }
      })
      for(const [rule,selectors] of issues.manual){
        manual.add(rule)
        for(const selector of selectors)reviewTargets.add(rule+' '+selector.join(' '))
      }
      if(issues.overflow)issues.failures.push(['Horizontal overflow'])
      counts.scans++
      counts.failures+=issues.failures.length
      if(issues.failures.length)console.error(label,size.width,JSON.stringify(issues.failures))
    }
    await page.setViewportSize(desktop)
  }
  async function notice(hindi=false){
    const trigger=button(hindi?'गोपनीयता और सुगम्यता':'Privacy & accessibility')
    await trigger.focus()
    await page.keyboard.press('Enter')
    const modal=page.getByRole('dialog')
    await modal.getByText('Test office',{exact:true}).waitFor()
    assert.equal(await modal.getByRole('link',{name:support}).getAttribute('href'),'mailto:'+support)
    assert.ok((await modal.innerText()).includes('Test retention schedule'))
    assert.equal(await modal.getAttribute('lang'),hindi?'hi':'en')
    await inspect(hindi?'Hindi privacy information':'English privacy information')
    await page.keyboard.press('Tab')
    assert.ok(await modal.evaluate(node=>node.contains(document.activeElement)))
    await modal.getByRole('button',{name:hindi?'English':'हिन्दी'}).click()
    assert.equal(await modal.getAttribute('lang'),hindi?'en':'hi')
    await page.keyboard.press('Escape')
    await modal.waitFor({state:'hidden'})
    await page.waitForFunction(()=>document.activeElement?.getAttribute('aria-haspopup')==='dialog')
    assert.ok(await trigger.evaluate(node=>document.activeElement===node))
  }
  await page.goto(origin)
  await button('Pair this browser').waitFor()
  await inspect('Initial administrator setup')
  await notice()
  await field('token').fill(token)
  await button('Continue').click()
  const secret=await page.locator('.ba-pair code').textContent()
  await page.locator('.ba-pair canvas').waitFor()
  await inspect('Authenticator setup')
  await field('password').fill('Synthetic account '+randomUUID())
  await field('code').fill(generateSync({secret}))
  await button('Activate and sign in').click()
  await page.getByRole('table',{name:'Staff accounts'}).waitFor()
  await inspect('Administrator roster')
  await notice()
  await page.getByText('Who can create a project or survey land?').click()
  assert.equal(await page.locator('.ba-guide li').count(),9)
  await inspect('Role guide')
  await button('Invite Field surveyor').click()
  assert.equal(await field('role').inputValue(),'Surveyor')
  await field('name').fill('Test field surveyor')
  await field('email').fill('staff@example.test')
  await field('role').selectOption('Surveyor')
  await field('state').selectOption('Gujarat')
  await field('district').fill('Anand')
  await inspect('Role and district dialog')
  await button('Create invitation').click()
  await button('Show invitation code').waitFor()
  assert.equal(await page.locator('#ba-receipt-code').getAttribute('type'),'password')
  await inspect('Masked invitation')
  await button('Done').click()
  await page.getByRole('button',{name:/Pending invitations/}).click()
  await button('Manage Test field surveyor').waitFor()
  assert.equal(await page.getByLabel('Filter by status').inputValue(),'pending')
  await inspect('Pending invitations')
  // Set only the synthetic pending account expiry, without changing the host clock.
  const db=new DatabaseSync(dbPath)
  try{assert.equal(db.prepare("UPDATE auth_accounts SET valid_until=1 WHERE status='pending'").run().changes,1)}
  finally{db.close()}
  await page.getByRole('button',{name:/Expired invitations/}).click()
  await button('Manage Test field surveyor').waitFor()
  assert.equal(await page.getByLabel('Filter by status').inputValue(),'expired')
  await page.getByText('Expired',{exact:true}).filter({visible:true}).first().waitFor()
  await inspect('Expired invitations')
  await button('Manage Test field surveyor').click()
  await button('Reset access').waitFor()
  await inspect('Account actions')
  await page.keyboard.press('Escape')
  await page.getByRole('button',{name:/Review activity/}).click()
  await page.getByRole('table',{name:'Recent activity'}).waitFor()
  await inspect('Security audit')
  await button('Sign out').click()
  await button('Sign in').waitFor()
  await inspect('Staff sign-in')
  await page.getByRole('link',{name:'View public bulletin'}).click()
  await page.getByText('No bulletin has been published yet.').waitFor()
  await inspect('Empty bulletin')
  await notice()
  // A stub exercises publication formatting without ever publishing a real notice.
  await page.route('**/api/v1/public',route=>route.fulfill({json:{
    at:new Date().toISOString(),notice:'Synthetic notice',totals:{projects:12345,proposed:3456.2,acquired:109.1,possession:73},
  }}))
  await page.reload()
  await page.getByText('Synthetic notice').waitFor()
  await inspect('English bulletin')
  await button('हिन्दी').click()
  await button('English').waitFor()
  assert.equal(await page.locator('html').getAttribute('lang'),'hi')
  await inspect('Hindi bulletin')
  await notice(true)
  await button('English').click()
  await page.route('**/api/v1/support',route=>route.fulfill({json:{contact:'bad@example.test?subject=unsafe'}}))
  await button('Privacy & accessibility').click()
  await page.getByText(/No email is available/).waitFor()
  assert.equal(await page.getByRole('dialog').getByRole('link').count(),0)
  if(process.env.BHUMI_A11Y_DETAILS)console.log('Manual checks',Array.from(reviewTargets).sort())
  assert.deepEqual(errors,[])
  console.log('Automated accessibility result',JSON.stringify({...counts,manualReview:[...manual].sort()}))
  assert.equal(counts.failures,0,'Accessibility or reflow failures')
}finally{
  await browser?.close()
  if(server?.exitCode===null){
    const closed=once(server,'exit')
    server.kill()
    await closed
  }
  for(const name of readdirSync(root))unlinkSync(join(root,name))
  rmdirSync(root)
}
