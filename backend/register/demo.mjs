import { createHash, randomUUID } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { applyCommand, canRead, check, checkAction, checkActor, newProject, projectKey, RegisterError } from './workflow.mjs'
import { createSeed } from './seed.mjs'

// Local demonstration only. x-demo-role selects a simulated persona, not a verified identity.
const digest = bytes => createHash('sha256').update(bytes).digest('hex')
const fileTypes = {
  'application/pdf': { extension: /\.pdf$/i, magic: Buffer.from('%PDF-') },
  'image/png': { extension: /\.png$/i, magic: Buffer.from('89504e470d0a1a0a', 'hex') },
  'image/jpeg': { extension: /\.jpe?g$/i, magic: Buffer.from('ffd8ff', 'hex') },
}

function decodeUpload({ name, data }) {
  check(typeof name === 'string' && name.trim() && name.length <= 255 && !/[\p{Cc}\\/:]/u.test(name), 'Invalid file name.')
  const prefix = typeof data === 'string' && /^data:(application\/pdf|image\/png|image\/jpeg);base64,/.exec(data)
  check(prefix, 'Attach a PDF, JPG or PNG file.')
  const mime = prefix[1]
  const { extension, magic } = fileTypes[mime]
  const base64 = data.slice(prefix[0].length)
  const bytes = Buffer.from(base64, 'base64')
  check(bytes.length <= 3 * 1024 * 1024, 'Files must be 3 MB or smaller.', 413)
  check(bytes.toString('base64') === base64 && bytes.subarray(0, magic.length).equals(magic) && extension.test(name),
    'The attachment is invalid or its extension does not match the file contents.')
  return { name, mime, bytes }
}

function addFile(db, project, { name, mime, bytes }, actor, at, parcelId) {
  const id = randomUUID()
  const versions = project.documents.filter(d => d.parcelId === parcelId && d.name.toLowerCase() === name.toLowerCase())
  const version = 1 + versions.reduce((max, doc) => Math.max(max, doc.version), 0)
  db.prepare('INSERT INTO documents (id, project, mime, bytes) VALUES (?, ?, ?, ?)').run(id, project.id, mime, bytes)
  project.documents.unshift({ id, name, version, at, actor, parcelId, hash: digest(bytes), size: bytes.length })
}

function sampleReceipt(project) {
  const text = [
    'BHUMI-SETU   /   Submission receipt', 'DEMO ONLY - Fictional project. No legal or financial validity.', '',
    project.id, project.name, project.agency, project.sector, project.purpose,
    `${project.district}, ${project.state}`, `Submitted: ${project.created}`, `Target date: ${project.due}`, '',
    'Proposed parcels',
    ...project.parcels.map(p => `${p.village} / ${p.survey}   ${p.area} ha   ${p.families} affected families`),
  ].join('\r\n')
  return { name: `${project.id}-submission.txt`, mime: 'text/plain; charset=utf-8', bytes: Buffer.from(text) }
}

function transaction(db, operation) {
  db.exec('BEGIN IMMEDIATE')
  try {
    const result = operation()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

function initialize(db, seed) {
  db.exec(`
    PRAGMA busy_timeout = 3000;
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY, search_key TEXT NOT NULL, data TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS projects_by_key ON projects(search_key);
    CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY, project TEXT NOT NULL REFERENCES projects(id),
      mime TEXT NOT NULL, bytes BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS receipts(request TEXT PRIMARY KEY, fingerprint TEXT NOT NULL, project TEXT NOT NULL REFERENCES projects(id));
    CREATE TABLE IF NOT EXISTS revision(id INTEGER PRIMARY KEY CHECK(id=1), tag TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS audit(
      sequence INTEGER PRIMARY KEY, at TEXT NOT NULL, actor TEXT NOT NULL,
      action TEXT NOT NULL, project TEXT, detail TEXT NOT NULL
    );
    CREATE TRIGGER IF NOT EXISTS audit_no_edit BEFORE UPDATE ON audit BEGIN
      SELECT RAISE(ABORT, 'Audit records are append-only');
    END;
    CREATE TRIGGER IF NOT EXISTS audit_no_removal BEFORE DELETE ON audit BEGIN
      SELECT RAISE(ABORT, 'Audit records are append-only');
    END;
  `)
  transaction(db, () => {
    if (db.prepare('SELECT tag FROM revision').get()) return
    const insert = db.prepare('INSERT INTO projects VALUES (?, ?, ?)')
    const update = db.prepare('UPDATE projects SET data=? WHERE id=?')
    const projects = seed ?? createSeed()
    projects.forEach((source, index) => {
      const project = structuredClone(source)
      insert.run(project.id, projectKey(project), JSON.stringify(project))
      if (!seed && index < 5) {
        addFile(db, project, sampleReceipt(project), 'Agency', project.created)
        update.run(JSON.stringify(project), project.id)
      }
    })
    db.prepare('INSERT INTO revision VALUES (1, ?)').run(randomUUID())
  })
}

// Record reads and signed-off case changes separately from the UI timeline.
// This local log is not tamper-proof against a database administrator.
function audit(db, actor, action, projectId, detail) {
  db.prepare('INSERT INTO audit(at, actor, action, project, detail) VALUES (?, ?, ?, ?, ?)')
    .run(new Date().toISOString(), actor, action, projectId, JSON.stringify(detail))
}

function readProject(db, id, actor) {
  const row = db.prepare('SELECT data FROM projects WHERE id=?').get(id)
  const project = row && JSON.parse(row.data)
  check(project && canRead(actor, project), 'Project not found in this jurisdiction.', 404)
  return project
}

function save(db, id, actor, body) {
  const { requestId } = body
  check(typeof requestId === 'string' && requestId.trim() && requestId.length <= 128, 'A request ID is required.')
  const fingerprint = digest(JSON.stringify([id, actor, body]))
  const command = id ? body : { action: 'submit', note: 'Proposal submitted', version: 0, file: body.file }
  check(!id || command.action !== 'submit', 'Use the proposal endpoint for a new submission.')
  checkAction(actor, command.action)
  return transaction(db, () => {
    // Replay before checking the optimistic version. A retry can arrive after later decisions.
    const receipt = db.prepare('SELECT fingerprint, project FROM receipts WHERE request=?').get(requestId)
    if (receipt) {
      check(receipt.fingerprint === fingerprint, 'That request ID was used for a different operation.', 409)
      return readProject(db, receipt.project, actor)
    }
    const at = new Date().toISOString()
    const project = id ? readProject(db, id, actor) : newProject(body.proposal, at)
    applyCommand(project, actor, command, at)
    const key = projectKey(project)
    if (!id || command.action === 'resubmit') {
      const duplicate = db.prepare("SELECT id FROM projects WHERE search_key=? AND id!=? AND json_extract(data,'$.stage')!='Rejected'").get(key, project.id)
      check(!duplicate, `This district already has a proposal with that name (${duplicate?.id}).`, 409)
    }
    if (!id) db.prepare('INSERT INTO projects VALUES (?, ?, ?)').run(project.id, key, JSON.stringify(project))
    if (command.file) {
      const upload = decodeUpload(command.file)
      addFile(db, project, upload, actor, at, command.parcelId)
    }
    db.prepare('UPDATE projects SET search_key=?, data=? WHERE id=?').run(key, JSON.stringify(project), project.id)
    audit(db, actor, command.action, project.id, {
      requestId, version: project.version, event: project.history[0],
      file: command.file ? project.documents[0] : undefined,
      proposal: body.proposal && (!id || command.action === 'resubmit') ? body.proposal : undefined,
      survey: command.action === 'survey' ? command.gps : undefined,
    })
    db.prepare('INSERT INTO receipts VALUES (?, ?, ?)').run(requestId, fingerprint, project.id)
    db.prepare('UPDATE revision SET tag=? WHERE id=1').run(randomUUID())
    return project
  })
}

async function requestBody(req) {
  check(req.headers['content-type']?.split(';')[0].trim() === 'application/json', 'Send JSON data.', 415)
  const buffers = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    check(size <= 5 * 1024 * 1024, 'Request exceeds the size limit.', 413)
    buffers.push(chunk)
  }
  let payload
  try { payload = JSON.parse(Buffer.concat(buffers).toString('utf8')) }
  catch { throw new RegisterError(400, 'Invalid JSON.') }
  check(payload && typeof payload === 'object' && !Array.isArray(payload), 'Expected a JSON object.')
  return payload
}

function respond(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(body))
}

export function createRegisterMiddleware({ dbPath = resolve('.local-data', 'register.sqlite'), seed } = {}) {
  let db
  async function register(req, res, next) {
    const path = req.url.split('?')[0]
    if (!/^\/api\/register(?:\/|$)/.test(path)) return next()
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    try {
      check(req.headers['sec-fetch-site'] !== 'cross-site', 'Use the local application for demo data.', 403)
      const actor = req.headers['x-demo-role']
      checkActor(actor)
      const route = /^\/api\/register(?:\/([\w-]+)(?:\/files\/([\w-]+))?)?\/?$/.exec(path)
      check(route, 'Unknown register route.', 404)
      const [, id, fileId] = route
      if (!db) {
        if (dbPath !== ':memory:') mkdirSync(dirname(dbPath), { recursive: true })
        const connection = new DatabaseSync(dbPath)
        try { initialize(connection, seed) }
        catch (error) { connection.close(); throw error }
        db = connection
      }
      if (req.method === 'GET' && !id) {
        const tag = `"${actor}-${db.prepare('SELECT tag FROM revision').get().tag}"`
        res.setHeader('Cache-Control', 'private, no-cache')
        res.setHeader('Vary', 'x-demo-role')
        res.setHeader('ETag', tag)
        if (req.headers['if-none-match'] === tag) {
          res.statusCode = 304
          return res.end()
        }
        const rows = db.prepare('SELECT data FROM projects ORDER BY rowid').all()
        const projects = rows.map(row => JSON.parse(row.data)).filter(project => canRead(actor, project))
        audit(db, actor, 'list', null, { tag, count: projects.length })
        return respond(res, 200, projects)
      }
      if (req.method === 'GET' && fileId) {
        const project = readProject(db, id, actor)
        const meta = project.documents.find(doc => doc.id === fileId)
        const file = db.prepare('SELECT mime, bytes FROM documents WHERE project=? AND id=?').get(id, fileId)
        check(file && meta, 'File not found.', 404)
        check(digest(file.bytes) === meta.hash, 'The stored file failed its integrity check.', 500)
        audit(db, actor, 'download', id, { fileId })
        res.setHeader('Content-Type', file.mime)
        res.setHeader('Content-Disposition', "attachment; filename*=UTF-8''" + encodeURIComponent(meta.name))
        return res.end(file.bytes)
      }
      if (req.method === 'POST' && !fileId) {
        const project = save(db, id, actor, await requestBody(req))
        return respond(res, 200, project)
      }
      throw new RegisterError(405, 'Method not allowed.')
    } catch (error) {
      if (error instanceof RegisterError) return respond(res, error.status, { error: error.message })
      console.error('Local register operation failed', error)
      return respond(res, 500, { error: 'The local register is unavailable. Please retry.' })
    }
  }
  register.close = () => { db?.close(); db = undefined }
  return register
}
