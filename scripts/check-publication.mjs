// Offline publication guard. Report paths and categories only. Never print a
// value, matched line, subprocess output, credential digest or exception text.
import {execFileSync} from 'node:child_process'
import {lstatSync,readFileSync,realpathSync} from 'node:fs'
import {resolve,relative,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../',import.meta.url))
const privatePath=/(?:^|\/)(?:\.local-data|secrets|private|backups|__pycache__|\.ssh|\.aws)(?:\/|$)|(?:^|\/)(?:\.npmrc|\.netrc|\.pgpass|\.htpasswd|id_(?:rsa|ed25519|ecdsa)|(?:credentials|service[-_]account)[^/]*\.json)$|\.(?:sqlite[^/]*|db(?:[.-][^/]*)?|sql\.gz|bak|log|dump|dmp|har|heapsnapshot|tfstate[^/]*|session(?:\.[^/]*)?|py[co]|dpapi|pem|key(?:\.[^/]*)?|p12|pfx|jks|keystore|kdbx|ppk)$/i
const releaseEnv=/^output\/release\/(?:[a-f0-9]{12}\/)?release\.env$/
const dockerArchive=/^output\/(?:BhumiSetu-Docker-linux-amd64-[a-f0-9]{12}\.zip|release\/(?:[a-f0-9]{12}\/)?bhumisetu-[a-f0-9]{12}\.tar\.gz)$/
const example=/(?:^|\/)\.env\.example$/
const knownFormats=[
  ['private key',/-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
  ['cloud or provider token',/\b(?:AKIA[A-Z0-9]{16}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{32,}|xox[baprs]-[\w-]{20,}|AIza[\w-]{35}|sk-(?:proj-)?[\w-]{32,}|(?:sk_live|rk_live|whsec)_[\w-]{12,})\b/],
  ['signed token',/\beyJ[\w-]{10,}\.eyJ[\w-]{10,}\.[\w-]{16,}/],
  ['credentials in URL',/[a-z][\w+.-]*:\/\/[^/\s:@<>{}]+:[^/\s@<>{}$]+@/i],
  ['authenticator enrolment',/otpauth:\/\/(?:totp|hotp)\/[^\s]*?[?&]secret=[a-z2-7]{12,}/i],
  ['session cookie',/(?:__Host-bhumi|bhumi)=[\w-]{43}(?![\w-])/],
  ['authorization header',/\b(?:Bearer|Basic)\s+(?![xX]{16})[\w+./=-]{24,}/i],
  ['embedded password',/\b(?:hash_password|hashPassword)\(\s*["'][^"'\r\n]{6,}["']/i],
  ['credential fallback',/\b(?:getenv|environ\.get)\(\s*["'][A-Z_]*(?:PASSWORD|PASSWD|SECRET|TOKEN|PRIVATE_KEY|API_KEY)["']\s*,\s*["'][^"'\r\n]+["']/i],
  ['embedded password hash',/\bpassword_hash["']?\s*[:=]\s*["'][^"'\r\n]{12,}["']/i],
]
const literal=/\b(?:[\w]+_)?(?:pass(?:word|wd)|db_pass|api_?key|secret(?:_?key)?|client_?secret|auth_?token|access_?token|refresh_?token|private_?key|signing_?key|webhook_?secret|otp_?secret|token)["']?\s*(?::|=(?!=))\s*["'`]([^"'`$\r\n]{6,})["'`]/gi
const placeholder=/^(?:<[^>]+>|\*+|[xX]+|redacted|placeholder|example|replace[-_ ]?me|your[-_ ][\w-]+)$/i
const fixture=/(?:^|\/)(?:test-[^/]+|[^/]+\.test)\.(?:mjs|js|ts)$/

function filePolicy(path){
  if(privatePath.test(path))return 'private or generated file'
  if(!example.test(path)&&!releaseEnv.test(path)&&/\.env(?:\..*)?$/i.test(path))return 'environment file'
  if(dockerArchive.test(path))return 'docker'
  if(/\.(?:zip|gz|tgz|rar|7z|tar)$/i.test(path))return 'unreviewed archive'
  if(/\.(?:png|jpg|jpeg|pdf|docx)$/i.test(path))return 'media'
}
function inspect(path,text){
  const results=new Set()
  if(releaseEnv.test(path)&&!/^BHUMI_RELEASE_IMAGE=bhumisetu-register:release-[a-f0-9]{12}\r?\n?$/.test(text))results.add('unexpected release configuration')
  if(example.test(path)&&text.split(/\r?\n/).some(line=>!/^(\s*|#.*|BHUMI_HOST_PORT=\d{1,5}|BHUMI_[A-Z_]+=)$/.test(line)))results.add('populated environment template')
  for(const [kind,rule] of knownFormats)if(rule.test(text))results.add(kind)
  for(const match of text.matchAll(literal)){
    const [assignment,value]=match
    if(placeholder.test(value))continue
    // A ternary such as isNew ? 'New password' : 'Current password'.
    if(/password['"]\s*:/.test(assignment)&&/^(?:current[- ]|new[- ])?password$/i.test(value))continue
    if(path==='src/services/adapters/aadhaarAdapter.ts'&&assignment.startsWith('aadhaar_ref_token:')&&/^token-[a-z]{6}$/i.test(value))continue
    if(fixture.test(path)){
      if(/\b(?:fixture|synthetic|test|temporary|dummy|invalid|passphrase)\b/i.test(value)||/\\[rn]/.test(value))continue
      if(value.length<=8&&/^\},403,/.test(text.slice(match.index+assignment.length)))continue
    }
    results.add('literal credential')
  }
  return results
}
function selfTest(){
  for(const path of ['.env','config/.env.prod','private/state','db.sqlite-wal','local.dpapi','server.pem','data.pyc','secret.key.bak','.local-data/x'])assert.ok(filePolicy(path))
  const marker='synthetic-'+'a'.repeat(30)
  for(const sample of ['SECRET_KEY = "'+marker+'"','db_password: "'+marker+'"','postgres:'+'//user:'+marker+'@example.test','ghp_'+'U'.repeat(36),'-----BEGIN '+'PRIVATE KEY-----','otpauth://totp/x?secret='+'X'.repeat(24),'whsec_'+marker,'bhumi='+'u'.repeat(43)])assert.ok(inspect('src/app.ts',sample).size>0)
  assert.ok(inspect('.env.example','BHUMI_ADMIN_NAME='+marker).size)
  assert.ok(inspect('db.py','os.getenv("POSTGRES_PASSWORD", "'+marker+'")').size)
  assert.ok(inspect('output/release/release.env','OTHER='+marker).size)
  assert.equal(inspect('src/test.mjs','const token = process.env.TOKEN').size,0)
  assert.equal(inspect('test-api.mjs','const password = "'+marker+'"').size,0)
  assert.equal(inspect('test-api.mjs','ghp_'+'U'.repeat(36)).size,1)
  console.log('PASS publication guard synthetic checks')
}
const git=(...args)=>execFileSync('git',args,{cwd:root,stdio:['ignore','pipe','pipe'],maxBuffer:16*1024*1024})
const paths=(...args)=>git(...args).toString('utf8').split('\0').filter(Boolean)
// Ask Git for the staged text blobs in a single local batch. Reject ambiguous
// paths before access, and fail closed on an unreadable or oversized snapshot.
function stagedText(names,inspectEntry){
  if(!names.length)return
  assert.ok(names.every(name=>!/[\n\r]/.test(name)))
  const output=execFileSync('git',['cat-file','--batch'],{
    cwd:root,input:names.map(name=>':'+name+'\n').join(''),maxBuffer:64*1024*1024,stdio:'pipe',
  })
  let cursor=0
  for(const name of names){
    const end=output.indexOf(10,cursor)
    assert.ok(end>=cursor)
    const header=output.toString('ascii',cursor,end).match(/^[a-f0-9]+ blob (\d+)$/)
    assert.ok(header)
    const length=Number(header[1])
    cursor=end+1
    assert.equal(output[cursor+length],10)
    inspectEntry(name,output.subarray(cursor,cursor+length))
    cursor+=length+1
  }
  assert.equal(cursor,output.length)
}
function scan(indexOnly){
  const issues=new Set()
  let files=0,media=0,archives=0
  const report=(path,kind)=>issues.add(kind+' '+JSON.stringify(path))
  function canRead(path){
    const policy=filePolicy(path)
    if(policy==='docker'){archives++;return}
    if(policy==='media'){media++;return}
    if(policy){report(path,policy);return}
    return true
  }
  function check(path,bytes){
    if(bytes.length>8*1024*1024){report(path,'large file requires review');return}
    if(bytes.includes(0)){report(path,'binary requires review');return}
    files++
    for(const kind of inspect(path,bytes.toString('utf8')))report(path,kind)
  }
  if(!indexOnly)for(const path of new Set(paths('ls-files','--cached','--others','--exclude-standard','-z'))){
    if(!canRead(path))continue
    const name=resolve(root,path)
    const stat=lstatSync(name,{throwIfNoEntry:false})
    if(!stat)continue // Working tree deletion.
    const file=relative(root,realpathSync(name))
    if(!stat.isFile()||isAbsolute(file)||file.startsWith('..')||privatePath.test(file.replaceAll('\\','/'))){
      report(path,'unsafe file path');continue
    }
    if(stat.size>8*1024*1024){report(path,'large file requires review');continue}
    check(path,readFileSync(name))
  }
  const staged=indexOnly?paths('ls-files','--cached','-z'):paths('diff','--cached','--name-only','--diff-filter=ACMRT','-z')
  stagedText(staged.filter(canRead),check)
  for(const issue of issues)console.error(issue)
  console.log('Scanned',files,'text entries. Separate review required for',media,'media and',archives,'Docker archives.')
  if(issues.size)process.exitCode=1
  else console.log('PASS no matching publication hazards in checked files')
}
try{
  const args=process.argv.slice(2)
  if(!args.length)scan(false)
  else if(args.length===1&&args[0]==='--index')scan(true)
  else if(args.length===1&&args[0]==='--self-test')selfTest()
  else throw Error()
}catch{
  console.error('Publication guard could not complete. Check repository access, arguments and fixture results.')
  process.exitCode=2
}
