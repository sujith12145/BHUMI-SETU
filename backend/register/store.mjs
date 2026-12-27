import {createHash, randomUUID} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {dirname,resolve} from 'node:path'
import {mkdirSync} from 'node:fs'
import {masterKey,unlock} from './vault.mjs'
import {check,checkAction,applyCommand,newProject,projectKey} from './workflow.mjs'
import {allowed,scopeKey,scopeSQL,visibleProject,canDownload} from './permissions.mjs'
import {decodeUpload} from './uploads.mjs'

const digest = value=>createHash('sha256').update(value).digest('hex')
const schema=`
PRAGMA busy_timeout=5000;
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;
PRAGMA synchronous=FULL;
PRAGMA trusted_schema=OFF;
CREATE TABLE IF NOT EXISTS projects(
  id TEXT PRIMARY KEY,search_key TEXT UNIQUE,state TEXT NOT NULL,district TEXT NOT NULL,
  agency TEXT NOT NULL,data TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS scope ON projects(state,district,agency);
CREATE TABLE IF NOT EXISTS documents(
  id TEXT PRIMARY KEY,project TEXT NOT NULL REFERENCES projects(id),bytes BLOB NOT NULL);
CREATE TABLE IF NOT EXISTS receipts(
  request TEXT PRIMARY KEY,fingerprint TEXT NOT NULL,project TEXT NOT NULL REFERENCES projects(id));
CREATE TABLE IF NOT EXISTS treasury_refs(
  ref TEXT PRIMARY KEY,project TEXT NOT NULL REFERENCES projects(id));
CREATE TABLE IF NOT EXISTS audit(
  id INTEGER PRIMARY KEY,record TEXT NOT NULL);
CREATE TRIGGER IF NOT EXISTS audit_no_edit BEFORE UPDATE ON audit BEGIN
  SELECT RAISE(ABORT,'Audit records are append-only');
END;
CREATE TRIGGER IF NOT EXISTS audit_no_delete BEFORE DELETE ON audit BEGIN
  SELECT RAISE(ABORT,'Audit records are append-only');
END;
CREATE TABLE IF NOT EXISTS prefs(owner TEXT PRIMARY KEY, data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS revision(id INTEGER PRIMARY KEY CHECK(id=1),tag TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reminders(
  id TEXT PRIMARY KEY,project TEXT NOT NULL REFERENCES projects(id),data TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,nextTry INTEGER NOT NULL DEFAULT 0,sent INTEGER);
`
export function openStore({production=false,dbPath=resolve('.local-data','staff.sqlite'),key}={}) {
  const master=key??masterKey({production,dbPath})
  if (dbPath!==':memory:') mkdirSync(dirname(dbPath),{recursive:true,mode:0o700})
  const db = new DatabaseSync(dbPath)
  let vault
  try {
    vault=unlock(db,master)
    // Never open a production register using local cookie or pairing rules.
    // The deployment tag is bound to the database data key.
    db.exec('CREATE TABLE IF NOT EXISTS environment(id INTEGER PRIMARY KEY CHECK(id=1), mark TEXT NOT NULL)')
    const expected=vault.index('environment:'+(production?'production':'local'))
    db.prepare('INSERT OR IGNORE INTO environment VALUES(1,?)').run(expected)
    if(db.prepare('SELECT mark FROM environment WHERE id=1').get().mark!==expected)
      throw Error('Database deployment mode mismatch. Keep production and local data separate.')
    db.exec(schema)
    db.prepare('INSERT OR IGNORE INTO revision VALUES (1,?)').run(randomUUID())
  } catch(e){db.close();throw e}
  function tx(fn) {
    db.exec('BEGIN IMMEDIATE')
    try { const result=fn();db.exec('COMMIT');return result }
    catch(err){ db.exec('ROLLBACK'); throw err }
  }
  const seal=(data,key)=>vault.seal(JSON.stringify(data),key)
  const open=(blob,key)=>JSON.parse(vault.open(blob,key))
  function audit(user,action,detail={},project=null) {
    const event={at:new Date().toISOString(),action,actor:user?.name??'System',userId:user?.id,role:user?.role,project,detail}
    const id=db.prepare('SELECT coalesce(max(id),0)+1 AS id FROM audit').get().id
    db.prepare('INSERT INTO audit VALUES (?,?)').run(id,seal(event,'audit:'+id))
  }
  function events() {
    return db.prepare('SELECT * FROM audit ORDER BY id DESC LIMIT 200').all().map(r=>{
      const {at,action,actor,project,role}=open(r.record,'audit:'+r.id)
      return {at,action,actor:role?actor+' · '+role:actor,project}
    })
  }
  function read(user,id) {
    const row=db.prepare('SELECT data FROM projects WHERE id=?').get(id)
    const p=row && open(row.data,'case:'+id)
    check(p&&allowed(user,p),'Project not found in this jurisdiction.',404)
    return p
  }
  function list(user) {
    const [filter,...params]=scopeSQL(vault,user)
    return db.prepare('SELECT id,data FROM projects WHERE '+filter+' ORDER BY rowid DESC').all(...params)
      .map(r=>visibleProject(user,open(r.data,'case:'+r.id)))
  }
  function bump() {db.prepare('UPDATE revision SET tag=?').run(randomUUID())}
  function write(p) {
    const key=p.stage==='Rejected'?null:vault.index('project:'+projectKey(p))
    const duplicate=db.prepare('SELECT id FROM projects WHERE search_key=? AND id<>?').get(key,p.id)
    check(!duplicate,'A proposal with that name already exists in this district.',409)
    const {state,district,agency}=scopeKey(vault,p)
    db.prepare(`INSERT INTO projects VALUES(?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET
      data=excluded.data,search_key=excluded.search_key,state=excluded.state,
      district=excluded.district,agency=excluded.agency`).run(p.id,key,state,district,agency,seal(p,'case:'+p.id))
    bump()
  }
  function file(user,p,id) {
    const d=p.documents.find(item=>item.id===id)
    check(d&&canDownload(user,d),'File not found.',404)
    const row=db.prepare('SELECT bytes FROM documents WHERE id=? AND project=?').get(id,p.id)
    check(row,'File not found.',404)
    const data=vault.openBytes(row.bytes,'file:'+p.id+':'+id)
    check(digest(data)===d.hash,'Document integrity check failed.',500)
    audit(user,'download',{id},p.id)
    return {...d,data}
  }
  function save(user,id,body) {
    const {requestId}=body
    check(typeof requestId==='string' && requestId.trim() && requestId.length<=128,'A request ID is required.')
    const command=id?body:{action:'submit',note:'Proposal submitted',version:0,file:body.file}
    check(!id||command.action!=='submit','Use the proposal endpoint for a new submission.')
    checkAction(user.role,command.action)
    const fingerprint=vault.index('body:'+JSON.stringify([id,user.id,body]))
    const request=vault.index('request:'+user.id+':'+requestId)
    return tx(()=>{
      const receipt=db.prepare('SELECT * FROM receipts WHERE request=?').get(request)
      if(receipt){
        check(receipt.fingerprint===fingerprint,'This request ID is already in use.',409)
        return visibleProject(user,read(user,receipt.project))
      }
      const at=new Date().toISOString()
      const p=id?read(user,id):newProject(body.proposal,at)
      if(!id) check(!db.prepare('SELECT 1 FROM projects WHERE id=?').get(p.id),'Identifier collision, retry submission.',409)
      check(allowed(user,p),'This proposal is outside your assigned jurisdiction.',403)
      const identity=vault.index('submitter:'+user.email)
      if(['approve','return','reject'].includes(command.action))
        check(!p.submittedByIndex?.includes(identity),'You cannot review your own submission.',403)
      applyCommand(p,user.role,command,at,user)
      check(allowed(user,p),'This revision is outside your assigned jurisdiction.',403)
      if (['submit','resubmit'].includes(command.action))
        p.submittedByIndex=[...new Set([...(p.submittedByIndex??[]),identity])]
      const change=p.history[0]
      if (change.treasuryRef) {
        const ref=vault.index('treasury:'+change.treasuryRef.normalize('NFKC').trim().toUpperCase())
        check(!db.prepare('SELECT 1 FROM treasury_refs WHERE ref=?').get(ref),'Treasury reference already recorded.',409)
        db.prepare('INSERT INTO treasury_refs VALUES(?,?)').run(ref,p.id)
      }
      let insert
      if (command.file) {
        const {name,mime,bytes}=decodeUpload(command.file)
        const parcelId=command.parcelId
        const normalized=name.normalize('NFKC').trim().toLowerCase()
        const versions=p.documents.filter(d=>d.parcelId===parcelId&&d.name.normalize('NFKC').trim().toLowerCase()===normalized)
        const version=1+versions.reduce((n,d)=>Math.max(n,d.version),0)
        const fileId=randomUUID()
        change.fileId=fileId
        p.documents.unshift({id:fileId,at,name,mime,version,parcelId,action:command.action,actor:user.role,
          userId:user.id,userName:user.name,size:bytes.length,hash:digest(bytes)})
        insert=()=>db.prepare('INSERT INTO documents VALUES(?,?,?)').run(fileId,p.id,vault.sealBytes(bytes,'file:'+p.id+':'+fileId))
      }
      write(p)
      insert?.()
      db.prepare('INSERT INTO receipts VALUES(?,?,?)').run(request,fingerprint,p.id)
      audit(user,command.action,{requestId,version:p.version,change},p.id)
      return visibleProject(user,p)
    })
  }
  return {db,vault,audit,events,list,save,read,file,write,bump,tx,seal,open,
    tag:u=>'"'+vault.index(u.id+':'+db.prepare('SELECT tag FROM revision').get().tag)+'"',
    close:()=>db.close()}
}
