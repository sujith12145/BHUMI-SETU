// Run after npm run build. All users, projects and evidence live in a disposable
// encrypted register. No role switching, saved cookies, server override or demo API.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { existsSync, mkdtempSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { generateSync } from 'otplib'
import { createRegisterMiddleware } from '../backend/register/index.mjs'

const supplied = process.env.BHUMI_PLAYWRIGHT_PATH
const { chromium } = await import(supplied
  ? pathToFileURL(statSync(supplied).isDirectory() ? resolve(supplied,'index.mjs') : supplied).href
  : 'playwright')
const portProbe = createServer().listen(0, '127.0.0.1')
await once(portProbe, 'listening')
const port = portProbe.address().port
portProbe.close()
await once(portProbe, 'close')
const origin = 'http://127.0.0.1:' + port
const tmp = mkdtempSync(join(tmpdir(), 'bhumi-role-ui-'))
const dbPath = join(tmp, 'register.sqlite')
const keyPath = join(tmp, 'wrapping.key')
const key = randomBytes(32)
const primary = 'Anand canal'
const local = { state:'Gujarat', district:'Anand', agency:'Water board' }
const regions = [
  [primary, local],
  ['Anand relief line', {...local, agency:'Second board'}],
  ['Bharuch extension', {...local, district:'Bharuch'}],
  ['Other state scheme', {...local, state:'Kerala', district:'Kollam'}],
]
// Number of projects from the ordered list above that should be visible.
const scopes = { Admin:0, Agency:1, Surveyor:2, Collector:2, Finance:2, Rehabilitation:2, State:3, National:4, Auditor:4 }
const expectedWork = {
  Collector:['District decisions',2,'Review the proposal'],
  Surveyor:['Field verification',1,'Survey the parcel'],
  Finance:['Compensation reconciliation',1,'Reconcile compensation'],
  Rehabilitation:['Family benefits',1,'Verify benefit delivery'],
  Agency:['Proposals and handover',1,'Acknowledge handover'],
  State:['District oversight',0],National:['National oversight',0],
  Auditor:['Case review',4,'Inspect case history'],
}
const accounts = new Map()
const errors = []
let server, browser

async function post(path, body, actor) {
  const res = await fetch(origin+'/api/'+path, {
    method:'POST', body:JSON.stringify(body),
    headers:{origin, 'Content-Type':'application/json', ...(actor ? {cookie:actor.cookie,'x-csrf-token':actor.csrf} : {})},
    redirect:'error',
  })
  assert.equal(res.status, 200, 'Unexpected fixture response from '+path)
  const result = await res.json()
  if (path === 'auth/activate') result.cookie = res.headers.get('set-cookie').split(';')[0]
  return result
}

async function prepare(setup) {
  async function activate(role, {token}) {
    const {email, secret} = await post('auth/enroll', {token})
    const password = 'Automated browser test ' + randomUUID()
    const session = await post('auth/activate', {token, password, code:generateSync({secret})})
    assert.equal(session.user.role, role)
    if (!accounts.has(role)) accounts.set(role, {email, password, secret})
    return session
  }
  const admin = await activate('Admin', setup)
  const invite = async (role, scope=local) => activate(role, await post('auth/invite', {
    role, ...scope, email:randomUUID()+'@example.test', name:'Fixture '+role,
  }, admin))
  for (const role of Object.keys(scopes)) {
    if (role === 'Admin' || role === 'Agency') continue
    await post('auth/logout', {}, await invite(role))
  }
  for (const [name,scope] of regions) {
    const agency = await invite('Agency', scope)
    await post('v1/register', {
      requestId:randomUUID(),
      proposal:{...scope, name, purpose:'Irrigation capacity', due:'2099-01-01', sector:'Irrigation', parcels:[{
        survey:'A-291', village:'Sample', area:1.7, families:1, displaced:1,
        familyLinks:[{code:'F-01',displaced:true,benefits:['Housing']}],
      }]},
      file:{name:'Plan.pdf',data:'data:application/pdf;base64,'+Buffer.from('%PDF-1.4\nSynthetic site plan').toString('base64')},
    }, agency)
    await post('auth/logout', {}, agency)
  }
  await post('auth/logout', {}, admin)
  // Activation consumes a time step. Respect server-side replay prevention.
  await delay(30500 - Date.now()%30000)
}

const button = (page,name) => page.getByRole('button', {name,exact:true})
const heading = (page,name) => page.getByRole('heading', {name,exact:true}).waitFor()
const desktop = {width:1366,height:900}
async function mobile(page, role) {
  await page.setViewportSize({width:390,height:844})
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), role+' mobile overflow')
  await page.setViewportSize(desktop)
}

async function signIn(role) {
  const page = await browser.newPage({viewport:desktop})
  page.setDefaultTimeout(10000)
  page.on('pageerror', () => errors.push(role+' unhandled browser error'))
  page.on('console', msg => { if (msg.type()==='error') errors.push(role+' browser console error') })
  page.on('response', res => {
    if (res.status()>=400) errors.push(role+' received HTTP '+res.status()+' at '+new URL(res.url()).pathname)
  })
  await page.goto(origin)
  const {email,password,secret} = accounts.get(role)
  try {
    await page.locator('input[name=email]').fill(email)
    await page.locator('input[name=password]').fill(password)
    await page.locator('input[name=code]').fill(generateSync({secret}))
  } catch { throw Error(role+' could not enter fixture credentials') }
  await button(page,'Sign in').click()
  await heading(page, role==='Admin' ? 'Access administration' : scopes[role]===4 ? 'National overview' : local.state+' overview')
  await mobile(page,role)
  assert.equal(await button(page,'Invite staff').count(), Number(role==='Admin'), role)
  assert.equal(await button(page,'Switch demo role').count(), 0)
  assert.equal(await button(page,'New proposal').count(), Number(role==='Agency'), role)
  assert.equal(await button(page,'Public bulletin').count(), Number(role==='National'), role)
  const exchange = ['Collector','Finance'].includes(role)
  assert.equal(await button(page,'Data exchange').count(), Number(exchange), role)
  if (role==='Admin') {
    assert.equal(await button(page,'Projects').count(), 0)
    await page.getByRole('table',{name:'Staff accounts'}).waitFor()
    await button(page,'Audit log').click()
    await page.getByRole('table',{name:'Recent activity'}).waitFor()
    return page
  }
  const [title,count,task] = expectedWork[role]
  await page.getByRole('button',{name:/Open my work/}).click()
  await heading(page,'My work')
  await heading(page,title)
  await mobile(page,role)
  const work = page.locator('.wq-items button')
  assert.equal(await work.count(),count,role+' queue size')
  if (task) {
    assert.equal(await work.filter({hasText:primary}).filter({hasText:task}).count(),1,role+' next action')
  } else {
    await heading(page,'Nothing waiting here')
  }
  if (role==='Surveyor') {
    await page.getByText(/Assigned to you · 1.7 ha/).waitFor()
    await page.getByLabel('Filter by assignment').selectOption({label:'Assigned to you'})
    assert.equal(await work.count(),1)
    await page.getByLabel('Search my work').fill('unrelated village')
    await heading(page,'No matches in this view')
    await button(page,'Reset work filters').click()
  }
  if (exchange) {
    await button(page,'Data exchange').click()
    await heading(page, role==='Collector'?'Cadastral revisions':'Treasury reconciliation')
  }
  await button(page,'Projects').click()
  await heading(page,'Projects')
  const projects = page.locator('.bs-portfolio .bs-project')
  await projects.first().waitFor()
  assert.equal(await projects.count(), scopes[role], role+' project count')
  for (const [i,[name]] of regions.entries()) {
    assert.equal(await projects.filter({hasText:name}).count(), Number(i<scopes[role]), role+' scope for '+name)
  }
  if (task && role!=='Auditor') {
    await button(page,'My work').click()
    await work.filter({hasText:primary}).click()
    if(role!=='Collector')await page.waitForURL(/#case\/[^/]+\/[^/]+\/parcels$/)
  } else await projects.filter({hasText:primary}).click()
  await heading(page,primary)
  await mobile(page,role)
  assert.equal(await page.getByRole('button',{name:/^Switch to /}).count(), 0)
  return page
}

async function signOut(page, role, summary) {
  if (role!=='Admin') await button(page,'Account and sign out').click()
  await button(page,'Sign out').click()
  await button(page,'Sign in').waitFor()
  await page.close()
  assert.deepEqual(errors, [])
  console.log('PASS '+role+' | '+summary)
}

async function act(page,label,withEvidence=true) {
  const form = page.locator('.cw-aside form')
  await form.locator('textarea').fill('Synthetic test record for '+label)
  if (withEvidence) {
    await form.locator('input[type=file]').setInputFiles({
      name:'Reference.pdf', mimeType:'application/pdf', buffer:Buffer.from('%PDF-1.4\nSynthetic '+label),
    })
    await form.locator('.cw-attached').waitFor()
  }
  const [response] = await Promise.all([
    page.waitForResponse(r => r.request().method()==='POST' && r.url().startsWith(origin+'/api/v1/register/')),
    button(page,label).click(),
  ])
  assert.equal(response.status(), 200, label+' rejected')
  await page.getByText('Saved to the case history.', {exact:true}).waitFor()
}

async function exercise() {
  await signOut(await signIn('Admin'),'Admin','staff accounts, security audit and no project controls')
  const collector = await signIn('Collector')
  await collector.locator('select[name=surveyorId]').selectOption({label:'Fixture Surveyor'})
  await act(collector,'Approve proposal',false)
  const surveyor = await signIn('Surveyor')
  await surveyor.setViewportSize({width:390,height:844})
  await button(surveyor,'Capture GPS').waitFor()
  await act(surveyor,'Record field survey',false)
  await surveyor.setViewportSize(desktop)
  await button(surveyor,'My work').click()
  await heading(surveyor,'Nothing waiting here')
  await signOut(surveyor,'Surveyor','named assignment and mobile field survey cleared from queue')
  await collector.reload()
  for (const k of ['assessment','consultation','consent']) {
    await collector.locator('input[name='+k+']').fill('Synthetic '+k)
  }
  await act(collector,'Record proceedings')
  await act(collector,'Issue notification')
  await collector.locator('.cw-aside input[placeholder="Whole rupees"]').fill('12000')
  await collector.locator('input[name=shareCode]').fill('R-01')
  await collector.locator('input[name=shareAmount]').fill('12000')
  await act(collector,'Declare award')

  const finance = await signIn('Finance')
  assert.equal(await finance.getByText(/Family entitlements/).count(),0)
  await finance.locator('.cw-aside input[type=number]').fill('12000')
  await finance.locator('select[name=recipient]').selectOption('R-01')
  await finance.locator('input[name=treasuryRef]').fill('TEST-001')
  await act(finance,'Record payment')
  await signOut(finance,'Finance','synthetic treasury evidence, no money moved')

  const rr = await signIn('Rehabilitation')
  assert.equal(await rr.getByText(/Award recipients|Treasury history/).count(),0)
  await rr.locator('select[name=delivery]').selectOption('F-01:Housing')
  await act(rr,'Record R&R delivery')
  await signOut(rr,'Rehabilitation','housing benefit and restricted financial details')
  await collector.reload()
  await act(collector,'Record possession')
  const agency = await signIn('Agency')
  await act(agency,'Confirm handover')
  await signOut(agency,'Agency','receipt and ownership scope')
  await collector.reload()
  await act(collector,'Close case',false)
  await collector.getByText('Closed',{exact:true}).first().waitFor()
  await signOut(collector,'Collector','approval, proceedings, notification, award, possession and closure')

  for (const role of ['State','National','Auditor']) {
    const page = await signIn(role)
    await page.locator('.cw-tabs button').filter({hasText:'Documents'}).click()
    await heading(page,'Read-only access')
    assert.equal(await page.locator('input[type=file]').count(),0)
    await page.locator('.cw-tabs button').filter({hasText:'History'}).click()
    await heading(page,'Case history')
    await heading(page,'Case closed')
    const history = await page.locator('.cw-timeline').innerText()
    assert.ok(!/TEST-001|F-01|R-01/.test(history),role+' should not receive private identifiers')
    if (role==='National') {
      await button(page,'Public bulletin').click()
      await heading(page,'National totals for review')
      await page.locator('.sv textarea').fill('Disposable UI test bulletin')
      await page.locator('.sv input[type=checkbox]').check()
      await button(page,'Publish bulletin').click()
      await page.locator('.sv-ok').waitFor()
      await page.getByText('Disposable UI test bulletin',{exact:true}).waitFor()
      await signOut(page,role,'national scope and isolated test bulletin')
    } else if (role==='State') {
      await button(page,'Reports').click()
      await button(page,'Save view').click()
      await page.getByLabel('Report name').fill('State summary')
      await button(page,'Save').click()
      await heading(page,'State summary')
      await signOut(page,role,'state scope and report view')
    } else {
      await button(page,'Audit log').click()
      await heading(page,'Workflow events')
      await page.getByLabel('Filter records').selectOption('Closure')
      await page.locator('.bs-ledger .bs-project').filter({hasText:primary}).click()
      await heading(page,'Case history')
      await signOut(page,role,'nationwide workflow history with identifiers removed')
    }
  }
}

try {
  writeFileSync(keyPath,key.toString('base64'),{mode:0o600})
  const fixture = createRegisterMiddleware({dbPath,key})
  let setup
  try { setup = fixture.bootstrap() } finally { fixture.close() }
  server = spawn(process.execPath,[resolve('backend/server.mjs')], {cwd:process.env.BHUMI_UI_ROOT||process.cwd(),windowsHide:true,env:{
    ...process.env, BHUMI_DB_PATH:dbPath, BHUMI_PORT:String(port), BHUMI_KEY_FILE:keyPath,
    BHUMI_TRUST_FILE:'', BHUMI_ALERT_URL:'', NODE_ENV:'test',
  }})
  server.stderr.pipe(process.stderr)
  await Promise.race([
    once(server.stdout,'data'),
    once(server,'exit').then(() => { throw Error('Isolated register closed before startup') }),
  ])
  await prepare(setup)
  browser = await chromium.launch({headless:true,executablePath:process.env.BHUMI_CHROME_PATH})
  await exercise()
  assert.deepEqual(errors, [])
  console.log('PASS 9/9 real role sign-ins, role controls, work queues, project scopes, mobile widths and sign-outs')
} finally {
  await browser?.close()
  if (server?.exitCode===null) {
    const stopped = once(server,'exit')
    server.kill()
    await stopped
  }
  for (const file of [keyPath,dbPath,dbPath+'-shm',dbPath+'-wal']) if (existsSync(file)) unlinkSync(file)
  rmdirSync(tmp)
}
