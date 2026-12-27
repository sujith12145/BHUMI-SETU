import {createHash} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import {backup,DatabaseSync} from 'node:sqlite'
import {dirname,join,resolve} from 'node:path'
import {
  chmodSync,closeSync,createReadStream,existsSync,fsyncSync,linkSync,lstatSync,
  mkdtempSync,openSync,rmdirSync,unlinkSync,
} from 'node:fs'
import {unlock,masterKey} from './register/vault.mjs'

const sidecars=['-wal','-shm','-journal']
const transient=['auth_sessions','auth_limits']
const hasTable=(db,name)=>!!db.prepare("SELECT 1 FROM sqlite_schema WHERE type='table' AND name=?").get(name)
const volatileTables=db=>hasTable(db,'auth_pairing')?[...transient,'auth_pairing']:transient
const fail=message=>{throw new Error(message)}

function sanitize(file){
  const copy=new DatabaseSync(file)
  try{
    // A standalone snapshot must not depend on a WAL that is left behind.
    copy.exec('PRAGMA trusted_schema=OFF; PRAGMA secure_delete=ON; PRAGMA synchronous=FULL')
    if(copy.prepare('PRAGMA journal_mode=DELETE').get().journal_mode!=='delete')fail('Cannot create a standalone snapshot.')
    copy.exec('BEGIN IMMEDIATE')
    for(const table of volatileTables(copy))copy.exec('DELETE FROM '+table)
    copy.exec(`UPDATE auth_accounts SET invite=NULL,valid_until=NULL;
      UPDATE auth_accounts SET otp=NULL,password=NULL WHERE status!='active';
      COMMIT; VACUUM;`)
  }finally{copy.close()}
}

function verify(file,key){
  if(sidecars.some(s=>existsSync(file+s)))fail('Snapshot has sidecar files. Use a closed, standalone backup.')
  const db=new DatabaseSync(file,{readOnly:true})
  const counts={projects:0,documents:0,accounts:0,audit:0}
  try{
    db.exec('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; BEGIN')
    if(db.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||db.prepare('PRAGMA foreign_key_check').get())
      fail('Snapshot failed database integrity checks.')
    if(!db.prepare('SELECT 1 FROM keyring WHERE id=1').get())fail('Missing snapshot keyring.')
    const vault=unlock(db,key)
    const open=(value,aad)=>JSON.parse(vault.open(value,aad))
    for(const table of volatileTables(db)){
      if(db.prepare('SELECT 1 FROM '+table+' LIMIT 1').get())fail('Snapshot contains temporary authentication data.')
    }
    for(const row of db.prepare('SELECT * FROM auth_accounts').iterate()){
      if(row.invite!==null||row.valid_until!==null||
        (row.status!=='active'&&(row.otp!==null||row.password!==null)))fail('Snapshot contains invitation material.')
      if(open(row.profile,'account:'+row.id).id!==row.id)fail('Invalid staff profile.')
      if(row.status==='active'){
        const password=open(row.password,'password:'+row.id)
        if(!password.hash||!password.salt||!vault.open(row.otp,'otp:'+row.id))fail('Invalid active account.')
      }
      counts.accounts++
    }
    const document=db.prepare('SELECT bytes FROM documents WHERE id=? AND project=?')
    for(const row of db.prepare('SELECT id,data FROM projects').iterate()){
      const project=open(row.data,'case:'+row.id)
      if(project.id!==row.id)fail('Case identifier mismatch.')
      const ids=new Set()
      for(const doc of project.documents){
        const data=document.get(doc.id,row.id)
        if(!data||ids.has(doc.id))fail('Missing or repeated attachment.')
        ids.add(doc.id)
        const bytes=vault.openBytes(data.bytes,'file:'+row.id+':'+doc.id)
        if(bytes.length!==doc.size||createHash('sha256').update(bytes).digest('hex')!==doc.hash)
          fail('Document checksum mismatch.')
        counts.documents++
      }
      counts.projects++
    }
    if(counts.documents!==db.prepare('SELECT count(*) AS n FROM documents').get().n)fail('Unreferenced attachment.')
    for(const row of db.prepare('SELECT id,record FROM audit ORDER BY id').iterate()){
      if(row.id!==++counts.audit||!open(row.record,'audit:'+row.id).action)fail('Incomplete audit trail.')
    }
    for(const row of db.prepare('SELECT owner,data FROM prefs').iterate())open(row.data,'prefs:'+row.owner)
    for(const row of db.prepare('SELECT id,data FROM reminders').iterate())open(row.data,'alert:'+row.id)
    if(hasTable(db,'exchanges')){
      for(const row of db.prepare('SELECT id,data FROM exchanges').iterate())open(row.data,'exchange:'+row.id)
    }
    if(hasTable(db,'disclosures')){
      for(const row of db.prepare('SELECT data FROM disclosures').iterate())open(row.data,'disclosure')
    }
    return counts
  }finally{db.close()}
}

async function inspect(file,key,expected){
  const hash=createHash('sha256')
  for await(const part of createReadStream(file))hash.update(part)
  const sha256=hash.digest('hex')
  if(expected&&expected.toLowerCase()!==sha256)fail('Snapshot SHA-256 does not match the supplied checksum.')
  return {...verify(file,key),sha256}
}

function flush(path,flags){
  const fd=openSync(path,flags)
  try{fsyncSync(fd)}finally{closeSync(fd)}
}

async function create(source,destination,key){
  if(existsSync(destination)||sidecars.some(s=>existsSync(destination+s))||/-(wal|shm|journal)$/i.test(destination))
    fail('Use a fresh snapshot filename without database sidecars.')
  process.umask(0o077)
  const parent=dirname(destination)
  const dir=mkdtempSync(join(parent,'.bhumi-staging-'))
  const stage=join(dir,'snapshot.sqlite')
  try{
    const db=new DatabaseSync(source,{readOnly:true})
    try{
      db.exec('PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=5000')
      await backup(db,stage)
    }finally{db.close()}
    chmodSync(stage,0o600)
    sanitize(stage)
    const result=await inspect(stage,key)
    flush(stage,'r+')
    // Both operations require a new directory entry. A normal Node rename
    // can replace the winner if two writers request the same filename.
    if(process.platform==='win32'){
      // The two-argument .NET move refuses to overwrite. Staging is on
      // the same volume. Paths remain literal, including spaces and quotes.
      const r=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',
        '$ErrorActionPreference="Stop"; [IO.File]::Move($env:BHUMI_STAGE,$env:BHUMI_OUTPUT)'],
      {windowsHide:true,encoding:'utf8',env:{...process.env,BHUMI_STAGE:stage,BHUMI_OUTPUT:destination}})
      if(r.error||r.status!==0)fail('Could not publish snapshot. Check directory access and use a new filename.')
    }else{
      linkSync(stage,destination)
      flush(parent,'r')
    }
    return result
  }finally{
    for(const suffix of ['',...sidecars])if(existsSync(stage+suffix))unlinkSync(stage+suffix)
    rmdirSync(dir)
  }
}

async function main(){
  const args=process.argv.slice(2)
  const checking=args[0]==='--verify'
  if(checking)args.shift()
  const [filename,expected]=args
  if(!filename||filename.startsWith('--')||args.length>(checking?2:1)||(expected&&!/^[a-f\d]{64}$/i.test(expected)))
    fail('Usage: node backend/backup.mjs <new-file> or node backend/backup.mjs --verify <snapshot> [sha256]')
  const production=process.env.NODE_ENV==='production'
  if(production&&!checking&&!process.env.BHUMI_DB_PATH)fail('Production snapshots require BHUMI_DB_PATH.')
  const dbPath=resolve(process.env.BHUMI_DB_PATH||'.local-data/staff.sqlite')
  const file=resolve(filename)
  if(!lstatSync(checking?file:dbPath,{throwIfNoEntry:false})?.isFile())fail('Specify an existing regular database file.')
  if(checking&&!process.env.BHUMI_KEY_FILE&&!existsSync(join(dirname(dbPath),'local.dpapi')))
    fail('Set BHUMI_KEY_FILE or point BHUMI_DB_PATH at the Windows key directory.')
  const key=masterKey({production,dbPath})
  const result=checking?await inspect(file,key,expected):await create(dbPath,file,key)
  console.log(JSON.stringify({verified:true,...result}))
}
try{await main()}catch(error){
  console.error('Snapshot operation failed.',error.message)
  process.exitCode=1
}
