// Synthetic, disposable Git objects only. Never pass the user's Git environment
// or a real reference to fast-import, and never echo a fixture or Git error.
import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {dirname,join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const scanner=fileURLToPath(new URL('./check-publication.mjs',import.meta.url))
const parent=resolve(tmpdir())
const cwd=mkdtempSync(join(parent,'bhumisetu-publication-'))
const env=Object.fromEntries(Object.entries(process.env).filter(([name])=>!/^GIT_/i.test(name)))
const git=(args,input)=>execFileSync('git',args,{input,cwd,env,stdio:'pipe'})
const marker='temporary-'+'a'.repeat(30)
const path='hidden-'+marker+'.ts'
const data=s=>'data '+Buffer.byteLength(s)+'\n'+s+'\n'
const file=(name,text)=>'M 100644 inline '+name+'\n'+data(text)
function fixture(branch,mark,from,edits,message='fixture'){
  return 'commit refs/heads/'+branch+'\nmark :'+mark+'\ncommitter Fixture <fixture@example.invalid> 1234567890 +0000\n'
    +data(message)+(from?'from :'+from+'\n':'')+edits+'\n'
}
function check(ref,expected){
  git(['symbolic-ref','HEAD','refs/heads/'+ref])
  const {status,stdout,stderr}=spawnSync(process.execPath,[scanner,'--history'],{cwd,env,encoding:'utf8'})
  assert.equal(status,expected)
  assert.ok(!stdout.includes(marker)&&!stderr.includes(marker))
}
try{
  git(['init','--bare','--quiet','--initial-branch=main','--template=','.'])
  git(['fast-import','--quiet'],[
    fixture('main',1,null,file('readme.md','safe')),
    fixture('side',2,1,file(path,'const SECRET_KEY = "'+marker+'"')),
    fixture('side',3,2,'D '+path+'\n'),
    // The merge tree and both parent trees are clean.
    fixture('merged',4,1,'merge :3\n'),
    fixture('message',5,1,'','ghp_'+'U'.repeat(36)+' '+marker),
    fixture('renamed',6,1,file('private/'+path,'safe')),
    fixture('root',7,null,file(path,'password_hash: "'+marker+'"')),
    fixture('later',8,7,'deleteall\n'+file('readme.md','safe')),
    'done\n',
  ].join(''))
  check('main',0)
  for(const ref of ['side','merged','message','renamed','later'])check(ref,1)
  writeFileSync(join(cwd,'shallow'),git(['rev-parse','HEAD']))
  check('later',2)
  console.log('PASS full history, merge parents, reverted files, rename rules, messages, redaction and shallow rejection')
}catch{
  console.error('Publication history fixture checks failed.')
  process.exitCode=1
}finally{
  assert.equal(dirname(cwd),parent)
  rmSync(cwd,{recursive:true,force:true})
}
