// Offline inventory check. Signed originals and the release decision stay
// with the responsible authority. This program cannot grant authorisation.
import {createHash} from 'node:crypto'
import {createReadStream,lstatSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {isDeploymentOrigin} from './check-deployment.mjs'

const controls=[
  'authority','release','hosting','identity','screening','security','privacy',
  'incident','recovery','capacity','accessibility','integration','decision',
]
const item={reviewedOn:'',reviewBy:'',sha256:''}
const index={
  origin:'',imageDigest:'',
  evidence:Object.fromEntries(controls.map(key=>[key,item])),
}
const fields=(value,shape)=>value!==null&&typeof value==='object'&&!Array.isArray(value)&&
  Object.keys(value).length===Object.keys(shape).length&&Object.keys(shape).every(key=>Object.hasOwn(value,key))
const day=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&
  Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value

async function matches(file,expected){
  const info=lstatSync(file,{throwIfNoEntry:false})
  if(!info?.isFile()||info.size===0)return false
  const hash=createHash('sha256')
  for await(const part of createReadStream(file))hash.update(part)
  return hash.digest('hex')===expected
}
async function check(folder){
  const {BHUMI_ORIGIN:origin,BHUMI_IMAGE_DIGEST:digest}=process.env
  if(!isDeploymentOrigin(origin)||!/^sha256:[0-9a-f]{64}$/.test(digest)){
    console.error('Set the independent BHUMI_ORIGIN and BHUMI_IMAGE_DIGEST values before checking evidence.')
    return 2
  }
  const file=join(folder,'review.json')
  const info=lstatSync(file)
  if(!info.isFile()||info.size>32768)throw Error()
  const record=JSON.parse(readFileSync(file,'utf8'))
  if(!fields(record,index)||!fields(record.evidence,index.evidence))throw Error()
  if(record.origin!==origin||record.imageDigest!==digest){
    console.error('The reviewed site or image differs from the deployment.')
    return 1
  }
  const today=new Date().toISOString().slice(0,10)
  const pending=[]
  for(const key of controls){
    const entry=record.evidence[key]
    if(!fields(entry,item)||!day(entry.reviewedOn)||!day(entry.reviewBy)||
       entry.reviewedOn>today||entry.reviewBy<today||
       typeof entry.sha256!=='string'||!/^[0-9a-f]{64}$/.test(entry.sha256)||
       !await matches(join(folder,key+'.receipt'),entry.sha256))pending.push(key)
  }
  if(!pending.includes('decision')&&controls.some(key=>
    day(record.evidence[key]?.reviewedOn)&&record.evidence[key].reviewedOn>record.evidence.decision.reviewedOn)){
    pending.push('decision')
  }
  if(pending.length){
    console.error('Missing, changed or out-of-date evidence for',pending.join(', '))
    return 1
  }
  console.log('All',controls.length,'receipt digests and review dates match. Verify signatures, scope and the release decision separately.')
  return 0
}

try{
  const [action,folder,...extra]=process.argv.slice(2)
  if(action==='--template'&&folder===undefined)console.log(JSON.stringify(index,null,2))
  else if(action==='--check'&&folder&&!extra.length)process.exitCode=await check(folder)
  else throw Error()
}catch{
  // Do not print supplied paths, document contents, digests or exception details.
  console.error('Cannot validate the review. Check the folder and review.json. Use --template or --check FOLDER.')
  process.exitCode=2
}
