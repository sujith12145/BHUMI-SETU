// Offline publication guard. Report paths and categories only. Never print a
// value, matched line, subprocess output, credential digest or exception text.
import {execFileSync} from 'node:child_process'
import {lstatSync,readFileSync,realpathSync} from 'node:fs'
import {resolve,relative,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

// In CI the trusted base scanner is copied outside the untrusted checkout.
const root=process.argv[2]==='--history'?process.cwd():fileURLToPath(new URL('../',import.meta.url))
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
  ['embedded password hash',/\bpassword_hash["']?\s*[:=]\s*["'][^"'\r\n]{6,}["']/i],
  ['literal login comparison',/(?:^|&&|\|\||\()\s*(?:\w+\.)?password\s*[!=]={1,2}\s*["'][^"'\r\n]{6,}["']/im],
  ['pre-filled login or secret',/\bset(?:(?:real|admin|login|new|initial|current|user|demo)?password|\w*secret)\s*\]\s*=\s*useState\(\s*["'](?![•●·*]+["'])[^"'\r\n]{6,}["']/i],
]
const literal=/\b(?:[\w]+_)?(?:pass(?:word|wd)|db_pass|api_?key|secret(?:_?key)?|client_?secret|auth_?token|access_?token|refresh_?token|private_?key|signing_?key|webhook_?secret|otp_?secret|token)["']?\s*(?::|=(?!=))\s*["'`]([^"'`$\r\n]{6,})["'`]/gi
const placeholder=/^(?:<[^>]+>|\*+|[xX]+|redacted|placeholder|example|replace[-_ ]?me|your[-_ ][\w-]+)$/i
const fixture=/(?:^|\/)(?:test-[^/]+|[^/]+\.test)\.(?:mjs|js|ts)$/

function filePolicy(path){
  if(/(?:^|\/)review\.json$|\.receipt$/i.test(path))return 'private acceptance record'
  if(privatePath.test(path))return 'private or generated file'
  if(!example.test(path)&&!releaseEnv.test(path)&&/\.env(?:\..*)?$/i.test(path))return 'environment file'
  if(dockerArchive.test(path))return 'docker'
  if(/\.(?:zip|gz|tgz|rar|7z|tar)$/i.test(path))return 'unreviewed archive'
  if(/\.(?:png|jpg|jpeg|pdf|docx)$/i.test(path))return 'media'
}
function inspect(path,text){
  const results=new Set()
  if(/(?:^|\/)webhooks_schema\.sql$/i.test(path)&&/::jsonb\s*,\s*'[^'\r\n]{6,}'\s*,\s*(?:true|false)\s*\)/i.test(text))results.add('webhook seed credential')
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
  for(const path of ['review.json','audit/review.json','audit/decision.receipt'])assert.ok(filePolicy(path))
  for(const path of ['.env','config/.env.prod','private/state','db.sqlite-wal','local.dpapi','server.pem','data.pyc','secret.key.bak','.local-data/x'])assert.ok(filePolicy(path))
  const marker='synthetic-'+'a'.repeat(30)
  for(const sample of ['SECRET_KEY = "'+marker+'"','db_password: "'+marker+'"','postgres:'+'//user:'+marker+'@example.test','ghp_'+'U'.repeat(36),'-----BEGIN '+'PRIVATE KEY-----','otpauth://totp/x?secret='+'X'.repeat(24),'whsec_'+marker,'bhumi='+'u'.repeat(43)])assert.ok(inspect('src/app.ts',sample).size>0)
  assert.ok(inspect('.env.example','BHUMI_ADMIN_NAME='+marker).size)
  assert.ok(inspect('db.py','os.getenv("POSTGRES_PASSWORD", "'+marker+'")').size)
  assert.ok(inspect('login.tsx','[password, setPassword] = useState("'+marker+'")').size)
  assert.equal(inspect('login.tsx','[demoPassword, setDemoPassword] = useState("••••••••")').size,0)
  assert.equal(inspect('auth.mjs',"typeof body.password==='string'").size,0)
  assert.ok(inspect('login.ts','password !== "'+marker+'"').size)
  assert.ok(inspect('webhooks_schema.sql',"::jsonb, '"+marker+"', TRUE)").size)
  assert.ok(inspect('output/release/release.env','OTHER='+marker).size)
  assert.equal(inspect('src/test.mjs','const token = process.env.TOKEN').size,0)
  assert.equal(inspect('test-api.mjs','const password = "'+marker+'"').size,0)
  assert.equal(inspect('test-api.mjs','ghp_'+'U'.repeat(36)).size,1)
  console.log('PASS publication guard synthetic checks')
}
const git=(...args)=>execFileSync('git',['--no-replace-objects',...args],{cwd:root,stdio:['ignore','pipe','pipe'],maxBuffer:16*1024*1024})
const paths=(...args)=>git(...args).toString('utf8').split('\0').filter(Boolean)
// Read raw objects without checkout, filters or text conversion. Fail closed on
// an ambiguous query, missing object, unexpected type or oversized batch.
function readObjects(entries,inspectEntry){
  if(!entries.length)return
  assert.ok(entries.every(({spec})=>!/[\n\r]/.test(spec)))
  const output=execFileSync('git',['--no-replace-objects','cat-file','--batch'],{
    cwd:root,input:entries.map(({spec})=>spec+'\n').join(''),maxBuffer:64*1024*1024,stdio:'pipe',
  })
  let cursor=0
  for(const {name,spec,type} of entries){
    const end=output.indexOf(10,cursor)
    assert.ok(end>=cursor)
    const header=output.toString('ascii',cursor,end).match(/^([a-f0-9]+) (blob|commit) (\d+)$/)
    assert.ok(header&&header[2]===type&&(spec.startsWith(':')||spec===header[1]))
    const length=Number(header[3])
    cursor=end+1
    assert.equal(output[cursor+length],10)
    inspectEntry(name,output.subarray(cursor,cursor+length))
    cursor+=length+1
  }
  assert.equal(cursor,output.length)
}
// Include roots, both sides of merges and intermediate versions deleted before
// HEAD. Check each distinct (path, blob) pair because file rules depend on names.
function history(check,canRead){
  assert.equal(git('rev-parse','--is-shallow-repository').toString().trim(),'false')
  const commits=git('rev-list','HEAD').toString().trim().split('\n')
  const entries=commits.map(spec=>{
    assert.match(spec,/^[a-f0-9]{40,64}$/)
    return {name:'commit message',spec,type:'commit'}
  })
  const raw=git('log','--raw','-m','--full-history','--root','--format=','--no-abbrev','--no-renames','--no-ext-diff','--no-textconv','--diff-filter=AMT','-z','HEAD','--')
  const changes=new TextDecoder('utf-8',{fatal:true}).decode(raw).split('\0')
  assert.equal(changes.pop(),'')
  const seen=new Set()
  for(let i=0;i<changes.length;i+=2){
    const match=changes[i].match(/^:\d{6} (100644|100755) [a-f0-9]+ ([a-f0-9]{40,64}) [AMT]$/)
    const name=changes[i+1]
    assert.ok(match&&name) // Links and submodules require separate review.
    const spec=match[2],key=spec+' '+name
    if(seen.has(key))continue
    seen.add(key)
    if(canRead(name))entries.push({name,spec,type:'blob'})
  }
  for(let i=0;i<entries.length;i+=256)readObjects(entries.slice(i,i+256),check)
  console.log('Checked',commits.length,'commits reachable from HEAD.')
}
function scan(indexOnly,allHistory=false){
  const issues=new Set()
  let files=0,media=0,archives=0
  // Never emit a filename, message, match or commit ID in history/CI output.
  const report=(path,kind)=>issues.add(allHistory?kind:kind+' '+JSON.stringify(path))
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
  if(!indexOnly&&!allHistory)for(const path of new Set(paths('ls-files','--cached','--others','--exclude-standard','-z'))){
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
  if(allHistory)history(check,canRead)
  else{
    const staged=indexOnly?paths('ls-files','--cached','-z'):paths('diff','--cached','--name-only','--diff-filter=ACMRT','-z')
    readObjects(staged.filter(canRead).map(name=>({name,spec:':'+name,type:'blob'})),check)
  }
  for(const issue of issues)console.error(issue)
  console.log('Scanned',files,'text entries. Separate review required for',media,'media and',archives,'Docker archives.')
  if(issues.size)process.exitCode=1
  else console.log('PASS no matching publication hazards in checked files')
}
try{
  const args=process.argv.slice(2)
  if(!args.length)scan(false)
  else if(args.length===1&&args[0]==='--index')scan(true)
  else if(args.length===1&&args[0]==='--history')scan(false,true)
  else if(args.length===1&&args[0]==='--self-test')selfTest()
  else throw Error()
}catch{
  console.error('Publication guard could not complete. Check repository access, arguments and fixture results.')
  process.exitCode=2
}
