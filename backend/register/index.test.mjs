import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, unlinkSync, rmdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { createRegisterMiddleware } from './demo.mjs'
import { createSeed } from './seed.mjs'
import { applyCommand, newProject, projectKey } from './workflow.mjs'

const proposal = {
  name: 'Pilot canal', agency: 'Water Board', purpose: 'Supply water to farms', sector: 'Irrigation',
  state: 'Andhra Pradesh', district: 'Guntur', due: '2028-10-13',
  parcels: [
    { village: 'North', survey: '12/1', area: 2.5, families: 5, displaced: 2 },
    { village: 'South', survey: '12/1', area: 6, families: 2, displaced: 0 },
  ],
}
const submit = (proposalData = proposal) => ({ proposal: proposalData, requestId: randomUUID() })
const pdf = (v = 1) => ({
  name: 'भूमि.pdf',
  data: 'data:application/pdf;base64,' + Buffer.from('%PDF-1.4\nsample ' + v).toString('base64'),
})

async function setup(t, options = { seed: [] }) {
  const api = createRegisterMiddleware({ dbPath: ':memory:', ...options })
  const server = createServer(api)
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  t.after(async () => {
    await new Promise(resolve => server.close(resolve))
    api.close()
  })
  const origin = 'http://127.0.0.1:' + server.address().port + '/api/register'
  const raw = (role, path = '', body, headers = {}) => fetch(origin + path, {
    method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined,
    headers: { 'Content-Type': 'application/json', 'x-demo-role': role, ...headers },
  })
  async function send(role, path, body, expected = 200) {
    const response = await raw(role, path, body)
    const result = await response.json()
    assert.equal(response.status, expected, result.error || `${role} ${body?.action || path}`)
    if (expected !== 200) assert.ok(result.error)
    return result
  }
  return { raw, send, api }
}

test('a submitted case crosses roles, survives a restart and supports conditional refresh', async t => {
  const folder = mkdtempSync(join(tmpdir(), 'register-test-'))
  const dbPath = join(folder, 'case.sqlite')
  const { send, raw, api } = await setup(t, { dbPath, seed: [] })
  t.after(() => { api.close(); unlinkSync(dbPath); rmdirSync(folder) })
  const first = await raw('National')
  const etag = first.headers.get('etag')
  assert.ok(etag)
  assert.deepEqual(await first.json(), [])
  assert.equal((await raw('National', '', null, { 'If-None-Match': etag })).status, 304)
  const request = submit()
  const created = await send('Agency', '', request)
  assert.equal(created.stage, 'Submitted')
  assert.equal(created.parcels.length, 2)
  const next = await raw('National', '', null, { 'If-None-Match': etag })
  assert.notEqual(next.headers.get('etag'), etag)
  assert.deepEqual(await next.json(), [created])
  api.close()
  assert.deepEqual(await send('Collector'), [created])
  assert.deepEqual(await send('Agency', '', request), created)
  await send('Agency', '', submit(), 409)
  await send('Agency', '', { ...request, proposal: { ...proposal, name: 'Different' } }, 409)
  const db = new DatabaseSync(dbPath)
  try {
    assert.equal(db.prepare("SELECT count(*) AS n FROM audit WHERE action='submit'").get().n, 1)
    assert.throws(() => db.exec('DELETE FROM audit'), /append-only/)
  } finally { db.close() }
})

test('submission validates dates, counts, duplicate parcels, areas and role', async t => {
  const { send } = await setup(t)
  await send('Unknown', '', undefined, 403)
  await send('Collector', '', submit(), 403)
  for (const bad of [
    { due: '2026-02-29' }, { purpose: ' ' }, { parcels: [] },
    { parcels: [proposal.parcels[0], proposal.parcels[0]] },
    { parcels: [{ ...proposal.parcels[0], area: -1 }] },
    { parcels: [{ ...proposal.parcels[0], displaced: 6 }] },
    { parcels: [{ ...proposal.parcels[0], families: 2.1 }] },
  ]) await send('Agency', '', submit({ ...proposal, ...bad }), 400)
  assert.deepEqual(await send('Auditor'), [])
})

test('return, correction and rejection retain the project ID and audit history', async t => {
  const { send } = await setup(t)
  const initial = await send('Agency', '', submit())
  const path = '/' + initial.id
  const revise = { action: 'return', note: 'Check area', version: 1, requestId: randomUUID() }
  await send('Agency', path, revise, 403)
  await send('Collector', path, { ...revise, note: '' }, 400)
  const returned = await send('Collector', path, revise)
  assert.equal(returned.stage, 'Returned')
  const revised = await send('Agency', path, {
    action: 'resubmit', version: returned.version, requestId: randomUUID(),
    proposal: { ...proposal, parcels: [proposal.parcels[1], { ...proposal.parcels[0], area: 2.65 }] }, note: 'Survey confirmed',
  })
  assert.equal(revised.id, initial.id)
  assert.equal(revised.parcels[1].id, initial.parcels[0].id)
  assert.equal(revised.parcels[1].area, 2.65)
  assert.equal(revised.stage, 'Submitted')
  const rejected = await send('Collector', path, { action: 'reject', note: 'Ineligible', version: 3, requestId: randomUUID() })
  assert.deepEqual(rejected.history.map(h => h.action), ['reject', 'resubmit', 'return', 'submit'])
  await send('Collector', path, { action: 'approve', version: 4, requestId: randomUUID() }, 409)
})

test('only the assigned operational role may advance each parcel and closure needs every parcel', async t => {
  const { send } = await setup(t)
  let project = await send('Agency', '', submit())
  const path = '/' + project.id
  const [a, b] = project.parcels.map(parcel => parcel.id)
  const gps = { lat: 16.4, lng: 80.48, accuracy: 10.4, time: new Date().toISOString() }
  const action = async (actor, name, parcelId, extra = {}, expected = 200) => {
    const command = { action: name, parcelId, version: project.version, requestId: randomUUID(), note: 'Reference', ...extra }
    const data = await send(actor, path, command, expected)
    if (expected === 200) project = data
    return command
  }
  await action('Surveyor', 'survey', a, { gps }, 409)
  await action('National', 'approve', undefined, {}, 403)
  await action('Collector', 'approve')
  await action('Surveyor', 'survey', a, { gps: { ...gps, lat: 100 } }, 400)
  const command = await action('Surveyor', 'survey', a, { gps, file: pdf() })
  assert.equal(project.documents.length, 1)
  await action('Collector', 'notify', a)
  assert.deepEqual(await send('Surveyor', path, command), project)
  await send('Surveyor', path, { ...command, requestId: randomUUID() }, 409)
  await action('Collector', 'object', a)
  await action('Collector', 'award', a, { amount: 150 }, 409)
  await action('Collector', 'resolve', a)
  await action('Collector', 'hold', a)
  await action('Collector', 'award', a, { amount: 150 }, 409)
  await action('Surveyor', 'survey', b, { gps: { lat: null, lng: null, accuracy: null, time: gps.time } })
  assert.equal(project.parcels[1].gps.lat, null)
  await action('Collector', 'notify', b)
  await action('Collector', 'award', b, { amount: 210 })
  await action('Finance', 'pay', b, { amount: 210 })
  assert.equal(project.parcels[1].step, 'Possession')
  await action('Collector', 'possess', b)
  await action('Collector', 'close', undefined, {}, 409)
  await action('Collector', 'release', a)
  await action('Collector', 'award', a, { amount: 150 })
  await action('Collector', 'pay', a, { amount: 50 }, 403)
  await action('Finance', 'pay', a, { amount: 151 }, 400)
  await action('Finance', 'pay', a, { amount: 120 })
  await action('Finance', 'pay', a, { amount: 30 })
  await action('Collector', 'possess', a, {}, 409)
  await action('Rehabilitation', 'rehabilitate', a, { amount: 3 }, 400)
  await action('Rehabilitation', 'rehabilitate', a, { amount: 2 })
  assert.equal(project.parcels[0].step, 'Possession')
  const reverse = await action('Finance', 'reverse', a, { amount: 50 })
  await action('Collector', 'possess', a, {}, 409)
  assert.equal(project.parcels[0].paid, 100)
  assert.equal(project.parcels[0].step, 'Settlement')
  await send('Finance', path, reverse)
  await action('Finance', 'pay', a, { amount: 50 })
  await action('Collector', 'possess', a)
  await action('Collector', 'close')
  assert.equal(project.stage, 'Closed')
  assert.equal(project.version, project.history.length)
  assert.equal(project.documents.length, 1)
  assert.deepEqual(await send('Auditor'), [project])
})

test('file bytes, version history and reads are scoped to the project and jurisdiction', async t => {
  const { send, raw } = await setup(t)
  const body = { ...submit({ ...proposal, state: 'Karnataka' }), file: pdf() }
  await send('Agency', '', { ...body, file: { ...pdf(), name: 'wrong.png' } }, 400)
  assert.deepEqual(await send('National'), [])
  const project = await send('Agency', '', body)
  const path = '/' + project.id
  const upload = { requestId: randomUUID(), version: 1, action: 'upload', file: pdf(2) }
  await send('Auditor', path, upload, 403)
  const next = await send('Agency', path, upload)
  assert.deepEqual(next.documents.map(d => d.version), [2, 1])
  assert.notEqual(next.documents[0].hash, next.documents[1].hash)
  assert.deepEqual(await send('State'), [])
  for (const doc of next.documents) {
    const file = path + '/files/' + doc.id
    await send('State', file, undefined, 404)
    const response = await raw('Auditor', file)
    assert.equal(response.headers.get('content-type'), 'application/pdf')
    assert.equal(await response.text(), '%PDF-1.4\nsample ' + doc.version)
  }
})

test('the demo starts with synthetic examples and downloadable receipts', async t => {
  const { send, raw } = await setup(t, {})
  const projects = await send('National')
  assert.ok(projects.length >= 5)
  assert.ok((await send('State')).every(p => p.state === 'Andhra Pradesh'))
  for (const p of projects.slice(0, 5)) {
    const response = await raw('Agency', '/' + p.id + '/files/' + p.documents[0].id)
    assert.match(await response.text(), /DEMO ONLY/)
  }
})

test('all seeded cases can be reconstructed from their chronological workflow events', () => {
  const projects = createSeed(Date.parse('2026-12-31T22:00:00Z'))
  assert.equal(new Set(projects.map(projectKey)).size, projects.length)
  assert.equal(new Set(projects.map(p => p.state)).size, 36)
  const canal = projects.find(p => p.name === 'Guntur Canal Modernisation')
  const area = field => canal.parcels.reduce((ha, p) => ha + (!field || p[field] ? p.area : 0), 0)
  assert.deepEqual([area(), area('notifiedAt'), area('awardedAt'), area('possessedAt')], [12, 10, 8, 6])
  assert.equal(canal.due, '2027-01-13')
  for (const source of projects) {
    assert.equal(source.id.split('-')[1], source.created.slice(0, 4))
    const project = newProject(source, source.created)
    project.id = source.id
    project.parcels.forEach((parcel, i) => { parcel.id = source.parcels[i].id })
    for (const event of source.history.toReversed()) {
      const gps = source.parcels.find(p => p.id === event.parcelId)?.gps
      applyCommand(project, event.actor, { ...event, gps, version: project.version }, event.at)
    }
    assert.deepEqual(JSON.parse(JSON.stringify(project)), JSON.parse(JSON.stringify(source)))
  }
})
