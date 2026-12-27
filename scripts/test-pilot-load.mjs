// Local smoke test only. Includes HTTP, encrypted data and JSON decoding.
// Excludes browser polling/render time, setup, persistent storage and remote networks.
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { generateSync } from 'otplib'
import { createRegisterMiddleware } from '../backend/register/index.mjs'

const projects = 80
const concurrency = 8
const api = createRegisterMiddleware({ dbPath: ':memory:', key: randomBytes(32) })
const server = createServer(api)
server.listen(0, '127.0.0.1')
await once(server, 'listening')
const origin = 'http://127.0.0.1:' + server.address().port
const register = 'v1/register'

async function call(route, session, body) {
  const response = await fetch(origin + '/api/' + route, {
    method: body ? 'POST' : 'GET',
    headers: {
      ...(body && { origin, 'Content-Type': 'application/json' }),
      ...(session && { cookie: session.cookie, 'x-csrf-token': session.csrf, 'x-bhumi-account': session.user.id }),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(60000),
    redirect: 'error',
  })
  const data = await response.json()
  assert.equal(response.status, 200, route + ' ' + (data.error || response.status))
  if (route === 'auth/activate') data.cookie = response.headers.get('set-cookie').split(';')[0]
  return data
}

async function activate({ token }) {
  const { secret } = await call('auth/enroll', null, { token })
  return call('auth/activate', null, {
    token, code: generateSync({ secret }), password: 'Isolated test ' + randomUUID(),
  })
}

try {
  const admin = await activate(api.bootstrap('Pilot test', 'operator@example.test'))
  const offices = []
  for (const scope of [{state:'Gujarat',district:'Anand'}, {state:'Andhra Pradesh',district:'Guntur'}]) {
    const invite = async role => activate(await call('auth/invite', admin, {
      ...scope, role, name: 'Synthetic ' + role, email: role + '-' + scope.district + '@example.test',
      agency: 'Synthetic works board',
    }))
    offices.push({scope, agency: await invite('Agency'), collector: await invite('Collector')})
  }
  const times = []
  const ids = new Set()
  const readers = async office => {
    const rows = await call(register, office.collector)
    assert.ok(rows.every(p => p.district === office.scope.district && p.state === office.scope.state))
    return rows
  }
  const started = performance.now()
  async function submit(i) {
    const office = offices[i % offices.length]
    const request = {
      requestId: randomUUID(),
      proposal: {
        ...office.scope, agency: office.agency.user.agency, purpose: 'Synthetic district pilot',
        name: 'Canal segment ' + i, sector: 'Irrigation', due: '2099-01-01',
        parcels: [{village:'Test village',survey:'S-' + i,area:1.25,families:0,displaced:0,familyLinks:[]}],
      },
      file: {
        name:'Sample plan.pdf',
        data:'data:application/pdf;base64,' + Buffer.from('%PDF-1.4\nSynthetic plan ' + i).toString('base64'),
      },
    }
    const start = performance.now()
    // Concurrent duplicate delivery and an independent district read.
    const [result, replay] = await Promise.all([
      call(register, office.agency, request), call(register, office.agency, request), readers(office),
    ])
    assert.equal(result.id, replay.id)
    assert.ok(!ids.has(result.id))
    ids.add(result.id)
    const rows = await readers(office)
    const visible = performance.now()
    const matching = rows.filter(p => p.id === result.id)
    assert.equal(matching.length, 1)
    assert.equal(matching[0].history.length, 1)
    assert.equal(matching[0].documents.length, 1)
    times.push(visible - start)
  }
  await Promise.all(Array.from({length:concurrency}, async (_, lane) => {
    for (let i=lane; i<projects; i+=concurrency) await submit(i)
  }))
  const elapsed = performance.now() - started
  const totals = await Promise.all(offices.map(async office => {
    const rows = await readers(office)
    assert.equal(rows.length, projects / offices.length)
    assert.ok(rows.every(p => ids.has(p.id)))
    return {district:office.scope.district, projects:rows.length}
  }))
  times.sort((a,b)=>a-b)
  assert.equal(ids.size, projects)
  const p95 = times[Math.ceil(times.length * .95) - 1]
  console.log(JSON.stringify({
    test: 'Loopback in-memory HTTP, first submit to confirmed collector read',
    projects, totals, concurrentWorkflows:concurrency, maxInFlightRequests:concurrency*3,
    duplicateRetries:projects, elapsedMs:Math.round(elapsed), p95Ms:Math.ceil(p95),
    visibleWithin60s:times.filter(t=>t<=60000).length,
  },null,2))
  assert.ok(p95<=60000)
} finally {
  server.close()
  server.closeAllConnections()
  await once(server, 'close')
  api.close()
}
