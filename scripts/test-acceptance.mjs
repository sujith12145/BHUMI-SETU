import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtempSync,rmdirSync,unlinkSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'
import {fileURLToPath} from 'node:url'

const cli=fileURLToPath(new URL('./check-acceptance.mjs',import.meta.url))
const date=offset=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10)
const sha=value=>createHash('sha256').update(value).digest('hex')
const digest='sha256:'+sha('synthetic image')
const origin='https://synthetic-review-site.co.in'
const env={...process.env,BHUMI_ORIGIN:origin,BHUMI_IMAGE_DIGEST:digest}
const run=(args,settings=env)=>spawnSync(process.execPath,[cli,...args],{env:settings,encoding:'utf8'})

test('operator evidence inventory fails closed and prints no sensitive values',t=>{
  const folder=mkdtempSync(join(tmpdir(),'bhumi-review-'))
  const created=new Set()
  t.after(()=>{
    for(const path of created)unlinkSync(path)
    rmdirSync(folder)
  })
  function write(name,content){
    const path=join(folder,name)
    writeFileSync(path,content)
    created.add(path)
  }
  const template=run(['--template'])
  assert.equal(template.status,0)
  const record=JSON.parse(template.stdout)
  const marker='private-content-for-redaction'
  function check(expected,settings=env){
    write('review.json',JSON.stringify(record))
    const {status,stdout,stderr}=run(['--check',folder],settings)
    assert.equal(status,expected)
    for(const value of [marker,origin,digest,folder])assert.ok(!(stdout+stderr).includes(value))
    return stderr
  }
  check(1)
  Object.assign(record,{origin,imageDigest:digest})
  assert.match(check(1),/hosting/)
  for(const [key,entry] of Object.entries(record.evidence)){
    const content=marker+'-'+key
    write(key+'.receipt',content)
    Object.assign(entry,{reviewedOn:date(-2),reviewBy:date(7),sha256:sha(content)})
  }
  check(0)
  check(2,{...env,BHUMI_ORIGIN:'https://localhost:8443'})
  check(1,{...env,BHUMI_IMAGE_DIGEST:'sha256:'+sha('different build')})
  check(1,{...env,BHUMI_ORIGIN:origin+':5443'})
  const {hosting,decision}=record.evidence
  decision.reviewedOn=date(-3)
  assert.match(check(1),/decision/)
  decision.reviewedOn=date(-1)
  for(const invalid of [date(1),'2026-02-29',marker]){
    hosting.reviewedOn=invalid
    assert.match(check(1),/hosting/)
  }
  hosting.reviewedOn=date(-2)
  hosting.reviewBy=date(-1)
  assert.match(check(1),/hosting/)
  hosting.reviewBy=date(1)
  check(0)
  write('hosting.receipt',marker+'-changed')
  assert.match(check(1),/hosting/)
  record.evidence[marker]={}
  check(2)
})
