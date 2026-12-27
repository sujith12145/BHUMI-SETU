import { randomBytes, hkdfSync, createCipheriv, createDecipheriv, createHmac } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { mkdirSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

// Production gets a 32-byte wrapping key from a secret mount. Only the wrapped
// data key is persisted, so a wrapping key change does not invalidate indexes.
function winProtect(bytes, verb) {
  const cmd = 'Add-Type -AssemblyName System.Security; $ErrorActionPreference="Stop"; ' +
    '$b=[Convert]::FromBase64String([Console]::ReadLine());' +
    '[Convert]::ToBase64String([Security.Cryptography.ProtectedData]::' + verb +
    '($b,$null,[Security.Cryptography.DataProtectionScope]::CurrentUser))'
  const r = spawnSync('powershell.exe', ['-NoProfile','-NonInteractive','-Command',cmd], {
    windowsHide:true, encoding:'utf8', input:bytes.toString('base64')+'\n', timeout:15000,
  })
  if (r.status || !r.stdout?.trim()) throw Error('Windows could not protect the local key. Run as the Windows user who created this register.')
  return Buffer.from(r.stdout.trim(),'base64')
}

export function masterKey({production,dbPath}) {
  const path = process.env.BHUMI_KEY_FILE
  if (path) {
    const raw = readFileSync(path, 'utf8').trim()
    const key = Buffer.from(raw,'base64')
    if (key.length !== 32 || key.toString('base64') !== raw) throw Error('BHUMI_KEY_FILE must contain a base64-encoded 32-byte secret.')
    return key
  }
  if (production) throw Error('Set BHUMI_KEY_FILE to a protected secret mount before running in production.')
  if (process.platform !== 'win32') throw Error('Set BHUMI_KEY_FILE for local use outside Windows.')
  const pathLocal = resolve(dirname(dbPath),'local.dpapi')
  if (!existsSync(pathLocal)) {
    if (existsSync(dbPath)) throw Error('The local key is missing. Restore it before opening this database.')
    mkdirSync(dirname(pathLocal), {recursive:true,mode:0o700})
    writeFileSync(pathLocal,winProtect(randomBytes(32),'Protect'),{flag:'wx',mode:0o600})
  }
  return winProtect(readFileSync(pathLocal),'Unprotect')
}

export function createVault(master) {
  if (master.length!==32) throw Error('Invalid register key')
  const derive = label=>Buffer.from(hkdfSync('sha256',master,'BhumiSetu-v1',label,32))
  const encryption=derive('data')
  const indexKey=derive('lookup')
  const draftKey=derive('offline')
  function sealBytes(value,aad) {
    const iv=randomBytes(12)
    const cipher=createCipheriv('aes-256-gcm',encryption,iv)
    cipher.setAAD(Buffer.from(aad))
    const data=Buffer.concat([cipher.update(value),cipher.final()])
    return Buffer.concat([iv,cipher.getAuthTag(),data])
  }
  function openBytes(payload,aad) {
    const bytes=Buffer.from(payload)
    if (bytes.length<28) throw Error('Invalid encrypted record')
    const decipher=createDecipheriv('aes-256-gcm',encryption,bytes.subarray(0,12),{authTagLength:16})
    decipher.setAAD(Buffer.from(aad))
    decipher.setAuthTag(bytes.subarray(12,28))
    return Buffer.concat([decipher.update(bytes.subarray(28)),decipher.final()])
  }
  return {sealBytes,openBytes,
    seal:(text,aad)=>sealBytes(Buffer.from(text),aad).toString('base64'),
    open:(blob,aad)=>openBytes(Buffer.from(blob,'base64'),aad).toString('utf8'),
    index:value=>createHmac('sha256',indexKey).update(value).digest('hex'),
    draftKey:id=>createHmac('sha256',draftKey).update(id).digest('base64'),
  }
}

export function unlock(db,key) {
  const wrapping=createVault(key)
  db.exec('CREATE TABLE IF NOT EXISTS keyring (id INTEGER PRIMARY KEY CHECK(id=1), wrapped BLOB NOT NULL)')
  const wrapped=db.prepare('SELECT wrapped FROM keyring WHERE id=1').get()?.wrapped
  if (!wrapped) {
    if (db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='projects'").get())
      throw Error('Missing keyring. Use a separate empty database or restore the secure backup.')
    db.prepare('INSERT INTO keyring VALUES (1,?)').run(wrapping.sealBytes(randomBytes(32),'register-key:1'))
  }
  try {
    return createVault(wrapping.openBytes(db.prepare('SELECT wrapped FROM keyring WHERE id=1').get().wrapped,'register-key:1'))
  } catch { throw Error('Unable to open the register. Check the wrapping key and the database.') }
}
