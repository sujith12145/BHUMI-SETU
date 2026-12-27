// Disposable register only. The CLI always starts an isolated in-memory server.
// A container harness can call runRoles with its own fresh HTTPS test instance.
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { setTimeout as delay } from 'node:timers/promises'
import { pathToFileURL } from 'node:url'
import { generateSync } from 'otplib'

const roles = ['Admin', 'Agency', 'Collector', 'Surveyor', 'Finance', 'Rehabilitation', 'State', 'National', 'Auditor']
const districtRoles = ['Collector', 'Surveyor', 'Finance', 'Rehabilitation']
const register = 'v1/register'
const anand = {state: 'Gujarat', district: 'Anand', agency: 'Synthetic board'}
const plan = Buffer.from('%PDF-1.4\nSynthetic plan\n%%EOF')
const file = {name: 'Synthetic.pdf', data: 'data:application/pdf;base64,' + plan.toString('base64')}
const fresh = () => ({requestId: randomUUID()})
const today = offset => new Date(Date.now() + 19800000 + offset * 86400000).toISOString().slice(0, 10)

export async function runRoles({origin, token, screening=false}) {
  assert.ok(typeof token === 'string' && /^[\w-]{43}$/.test(token), 'A disposable setup token is required')
  const url = new URL(origin)
  assert.ok(url.origin === origin && (url.protocol === 'https:' || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin)))
  const secure = url.protocol === 'https:'
  const sessions = {}
  async function call(path, actor, body, expected = 200, headers = {}) {
    const res = await fetch(origin + '/api/' + path, {
      method: body ? 'POST' : 'GET', redirect: 'error', signal: AbortSignal.timeout(20000),
      headers: {
        ...(body && {origin, 'content-type': 'application/json'}),
        ...(actor && {cookie: actor.cookie, 'x-csrf-token': actor.csrf, 'x-bhumi-account': actor.user.id}),
        ...headers,
      },
      body: body && JSON.stringify(body),
    })
    // Never print request data, credentials, cookies, or server response bodies.
    const label = [actor?.user.role || 'public', path, body?.action || ''].join(' ')
    assert.equal(res.status, expected, label + 'returned ' + res.status + ', expected ' + expected)
    assert.match(res.headers.get('cache-control'), /no-store/)
    if (expected === 200 && path.includes('/files/')) {
      assert.match(res.headers.get('content-disposition'), /^attachment;/)
      assert.ok(Buffer.from(await res.arrayBuffer()).equals(plan), 'Evidence changed in transit')
      return
    }
    const result = await res.json()
    if (expected === 200 && ['auth/activate', 'auth/login'].includes(path)) {
      const cookie = res.headers.get('set-cookie')
      assert.ok(cookie?.includes('HttpOnly') && cookie.includes('SameSite=Strict'))
      if (secure) assert.ok(cookie.startsWith('__Host-bhumi=') && cookie.includes('; Secure'))
      assert.ok(result.user?.id && result.csrf)
      result.cookie = cookie.split(';')[0]
    }
    return result
  }

  const state = await call('auth/session')
  assert.ok(state.setup && !state.user, 'Use a new disposable test register')
  if (secure) {
    assert.equal(state.localPairing, false)
    await call('auth/pair-request', null, {}, 404)
  }
  await call(register, null, null, 401)
  const accounts = []
  async function activate(name, role, invitation) {
    const {secret, email} = await call('auth/enroll', null, {token: invitation})
    assert.ok(/@(example\.test|bhumi\.test|bhumi\.invalid)$/.test(email), 'Test addresses only')
    const password = 'Temporary synthetic ' + randomUUID()
    const code = generateSync({secret})
    const session = await call('auth/activate', null, {token: invitation, password, code})
    assert.equal(session.user.role, role)
    assert.ok(session.user.email === email)
    if (role === 'Admin') {
      await call('auth/enroll', null, {token: invitation}, 401)
      await call('auth/login', null, {email, password, code}, 401)
    }
    sessions[name] = session
    accounts.push({name, role, email, password, secret})
  }
  await activate('Admin', 'Admin', token)
  const invite = async (name, role, scope) => {
    const result = await call('auth/invite', sessions.Admin, {
      ...scope, name: 'Test ' + name, email: name.toLowerCase() + '@example.test', role,
    })
    await activate(name, role, result.token)
  }
  for (const role of roles.slice(1)) await invite(role, role, anand)
  // Distinct agencies of the same district, another district, and another state.
  await invite('Neighbour', 'Agency', {...anand, agency: 'Second test board'})
  await invite('OtherDistrict', 'Agency', {...anand, district: 'Bharuch'})
  await invite('OtherState', 'Agency', {...anand, state: 'Andhra Pradesh', district: 'Guntur'})

  for (const {name} of accounts) {
    await call('auth/logout', sessions[name], {})
    assert.equal((await call('auth/session', null, null, 200, {cookie: sessions[name].cookie})).user, null)
  }
  // Use the next real authenticator period. No synthetic server clock or MFA override.
  console.log('Activated the isolated test accounts. Waiting for fresh authenticator codes.')
  await delay(30_000 - Date.now() % 30_000 + 1000)
  for (const {name, role, email, password, secret} of accounts) {
    const staff = await call('auth/login', null, {email, password, code: generateSync({secret})})
    assert.equal(staff.user.role, role)
    assert.equal(staff.user.id, sessions[name].user.id)
    assert.ok(staff.cookie !== sessions[name].cookie)
    assert.equal(!!staff.draftKey, role === 'Surveyor')
    sessions[name] = staff
  }
  const {Admin, Agency, Collector, Surveyor, Finance, Rehabilitation, State, National, Auditor} = sessions
  const {users} = await call('auth/users', Admin)
  assert.equal(users.length, accounts.length)
  assert.ok(users.every(u => u.status === 'active'))
  await call(register, Admin, null, 403)
  for (const role of roles.slice(1)) {
    await call('auth/users', sessions[role], null, 403)
    if (role !== 'National') await call('v1/publication', sessions[role], null, 403)
    await call('v1/exchange', sessions[role], null, ['Collector', 'Finance'].includes(role) ? 200 : 403)
  }
  console.log('PASS 9/9 password + authenticator logins, session rotation and role checks')

  const projects = []
  for (const name of ['Agency', 'Neighbour', 'OtherDistrict', 'OtherState']) {
    const staff = sessions[name]
    const {state, district, agency} = staff.user
    const proposal = {
      state, district, agency, name: 'Synthetic canal ' + name, sector: 'Irrigation',
      purpose: 'Test case only', due: today(3),
      parcels: [{survey: '15/2', village: 'Fixture', area: 2.25,
        familyLinks: [{code: 'FAMILY-01', displaced: true, benefits: ['Housing']}]}],
    }
    const body = {...fresh(), proposal, file}
    if (name === 'Agency') {
      if(screening){
        const data='data:application/pdf;base64,'+Buffer.from('%PDF-1.4\nBHUMISETU_FIXTURE_MARKER_2026\n%%EOF').toString('base64')
        await call(register,staff,{...body,file:{...file,data}},422)
        assert.deepEqual(await call(register,staff),[])
        console.log('PASS ClamAV blocked a harmless synthetic marker before any project was written')
      }
      await call(register, staff, body, 403, {'x-csrf-token': ''})
      await call(register, staff, {...body, proposal: {...proposal, district: 'Bharuch'}}, 403)
    }
    const project = await call(register, staff, body)
    assert.equal((await call(register, staff, body)).id, project.id)
    projects.push(project)
  }
  const [main, , remote] = projects
  const ids = projects.map(p => p.id)
  const resource = register + '/' + main.id
  const supports = actor => ({...fresh(), version: 1, action: 'approve', note: 'Review by ' + actor})
  for (const role of roles.slice(1)) {
    const staff = sessions[role]
    const size = role === 'Agency' ? 1 : districtRoles.includes(role) ? 2 : role === 'State' ? 3 : 4
    const visible = await call(register, staff)
    assert.deepEqual(visible.map(p => p.id).sort(), ids.slice(0, size).sort(), role + ' scope')
    if (role !== 'Collector') await call(resource, staff, supports(role), 403)
    if (size < 4) {
      const unseen = projects[size]
      await call(register + '/' + unseen.id + '/files/' + unseen.documents[0].id, staff, null, 404)
    }
  }
  await call(register + '/' + remote.id, Collector, supports('Collector'), 404)
  await call(resource, Collector, {...fresh(), version: 1, action: 'survey'}, 403)
  await call(resource + '/files/' + main.documents[0].id, Auditor)
  const {items} = await call('v1/reminders', State)
  assert.deepEqual(items.map(x => x.project).sort(), ids.slice(0, 3).sort())
  await call('v1/export', State, {format: 'report.csv', count: 3})
  console.log('PASS agency, district, state and national scopes, deadlines and evidence downloads')

  let current = main
  async function action(actor, verb, extra = {}, expected = 200) {
    const args = {...fresh(), version: current.version, action: verb, note: 'Synthetic ' + verb, ...extra}
    const result = await call(resource, actor, args, expected)
    if (expected !== 200) return
    assert.equal(result.version, current.version + 1)
    assert.equal(result.history[0].userId, actor.user.id)
    assert.equal(result.history[0].action, verb)
    current = result
  }
  assert.deepEqual((await call('v1/surveyors',Collector)).staff,[{id:Surveyor.user.id,name:Surveyor.user.name}])
  await call('v1/surveyors',Surveyor,null,403)
  await action(Collector,'approve',{surveyorId:Finance.user.id},403)
  await action(Collector,'approve',{surveyorId:Surveyor.user.id,surveyorName:'Untrusted label'})
  const parcelId = main.parcels[0].id
  assert.equal(current.parcels[0].surveyorName,Surveyor.user.name)
  await action(Collector,'assign',{parcelId,surveyorId:''})
  assert.equal(current.parcels[0].surveyorId,undefined)
  await action(Collector,'assign',{parcelId,surveyorId:Surveyor.user.id})
  await action(Surveyor,'assign',{parcelId,surveyorId:''},403)
  assert.equal((await call(register,Agency))[0].parcels[0].surveyorName,undefined)
  const doc = {file, parcelId, occurredOn: today(0)}
  await action(Surveyor, 'survey', {parcelId, gps: {lat: 22.56, lng: 72.94, accuracy: 3, time: new Date().toISOString()}})
  await action(Collector,'assign',{parcelId,surveyorId:''},409)
  await action(Collector, 'consult', {...doc, assessment: 'Test A', consultation: 'Test B', consent: 'Test C'})
  await action(Collector, 'notify', doc)
  const amount = 12500, recipient = 'TEST-01', treasuryRef = 'TEST-REFERENCE'
  await action(Collector, 'award', {...doc, amount, allocations: [{amount, recipient}]})
  await action(Finance, 'pay', {...doc, amount, recipient, treasuryRef})
  const receipt = resource + '/files/' + current.documents[0].id
  await call(receipt, Finance)
  await call(receipt, Auditor, null, 404)
  await action(Collector, 'possess', doc, 409)
  await action(Rehabilitation, 'rehabilitate', {...doc, familyCode: 'FAMILY-01', benefit: 'Housing'})
  await action(Collector, 'possess', doc)
  await action(Collector, 'close', {}, 409)
  await action(Agency, 'handover', doc)
  await action(Collector, 'close')
  assert.equal(current.stage, 'Closed')
  assert.equal(current.parcels[0].paid, amount)
  assert.equal(current.parcels[0].settled, 1)
  for (const role of roles.slice(1)) {
    const p = (await call(register, sessions[role])).find(p => p.id === main.id)
    assert.equal(p.stage, 'Closed')
    const t = p.parcels[0]
    assert.equal(!!t.gps, ['Agency', 'Surveyor', 'Collector'].includes(role))
    assert.equal(!!t.familyLinks, ['Agency', 'Rehabilitation', 'Collector'].includes(role))
    assert.equal(!!t.transactions, ['Finance', 'Collector'].includes(role))
    assert.equal(JSON.stringify(p).includes(treasuryRef), ['Finance', 'Collector'].includes(role))
    assert.equal(JSON.stringify(p).includes('FAMILY-01'), ['Agency', 'Rehabilitation', 'Collector'].includes(role))
  }
  console.log('PASS proposal through closure with synthetic treasury evidence, R&R and restricted fields')

  const {tag, totals} = await call('v1/publication', National)
  assert.deepEqual(totals, {projects: 4, proposed: 9, acquired: 2.25, possession: 2.25})
  const publication = {tag, notice: 'Synthetic isolated test only', approved: true}
  await call('v1/publication', Auditor, publication, 403)
  await call('v1/publication', National, publication)
  const bulletin = await call('v1/public')
  assert.deepEqual(bulletin.totals, totals)
  assert.deepEqual(Object.keys(bulletin).sort(), ['at', 'notice', 'totals'])
  await call('auth/revoke', Admin, {id: Surveyor.user.id})
  await call(register, Surveyor, null, 401)
  const {events} = await call('auth/audit', Admin)
  for (const event of ['submit', 'approve', 'survey', 'award', 'pay', 'rehabilitate', 'handover', 'close', 'publish', 'auth.revoke']) {
    assert.ok(events.some(e => e.action === event), 'Missing audit entry for ' + event)
  }
  for (const account of Object.values(sessions)) if (account !== Surveyor) await call('auth/logout', account, {})
  console.log('PASS national publication, audit trail, revocation and sign-out for all test accounts')
  return {roles: roles.length, projects: totals.projects, closed: 1}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {createRegisterMiddleware} = await import('../backend/register/index.mjs')
  const api = createRegisterMiddleware({dbPath: ':memory:', key: randomBytes(32)})
  const server = createServer(api)
  try {
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const {token} = api.bootstrap('Test administrator', 'operator@example.test')
    await runRoles({origin: 'http://127.0.0.1:' + server.address().port, token})
  } finally {
    await new Promise(resolve => server.close(resolve))
    api.close()
  }
}
