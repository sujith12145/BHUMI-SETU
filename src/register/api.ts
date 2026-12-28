import type { Command, NewProject, Project, Evidence, Actor } from './model'
import {isDemo,authHeaders,checked,sessionSignal} from './session'
const root=isDemo()?'/api/register':'/api/v1/register'
const headersFor=(actor:Actor,method='GET'):Record<string,string>=>isDemo()?{'x-demo-role':actor}:authHeaders(method)
export async function loadRegister(actor:Actor,etag:string,signal:AbortSignal){
  const headers=headersFor(actor)
  if(!isDemo()){
    signal=AbortSignal.any([signal,sessionSignal()])
    const [validator,since]=etag.split('|')
    if(validator)headers['If-None-Match']=validator
    const list:Project[]=[]
    let cursor:string|null=null,tag='',partial=false
    do{
      const query=new URLSearchParams({limit:'100'})
      if(cursor)query.set('cursor',cursor)
      else if(since)query.set('since',since)
      const reply=await fetch(root+'/page?'+query,{headers,signal,cache:'no-store',redirect:'error'})
      signal.throwIfAborted()
      if(!cursor&&reply.status===304)return null
      await checked(reply)
      const part:{projects:Project[];tag:string;sync:string;nextCursor:string|null;partial:boolean}=await reply.json()
      signal.throwIfAborted()
      if(!cursor){
        tag=part.tag+'|'+part.sync
        partial=part.partial
        delete headers['If-None-Match']
      }
      list.push(...part.projects)
      cursor=part.nextCursor
    }while(cursor)
    return {list,tag,partial}
  }
  if(etag) headers['If-None-Match']=etag
  const res=await fetch(root,{headers,signal,cache:'no-store'})
  if(res.status===304) return null
  await checked(res)
  const list:Project[]=await res.json()
  if(!Array.isArray(list))throw new Error('Use npm run dev or npm run preview to load the register API.')
  return {list,tag:res.headers.get('ETag')||'',partial:false}
}
export async function postChange(actor:Actor,id:string,body:Command | {proposal:NewProject;file?: Command['file'];requestId:string}):Promise<Project> {
  const url=id?root+'/'+encodeURIComponent(id):root
  const signal=sessionSignal()
  const res=await checked(await fetch(url,{method:'POST',signal,cache:'no-store',redirect:'error',headers:{...headersFor(actor,'POST'),'Content-Type':'application/json'}, body:JSON.stringify(body)}),signal)
  const result=await res.json()
  signal.throwIfAborted()
  return result
}
export function saveBlob(name:string,data:Blob){
  const a=document.createElement('a')
  a.download=name
  a.href=URL.createObjectURL(data)
  const signal=sessionSignal()
  const revoke=()=>{
    clearTimeout(timer)
    signal.removeEventListener('abort',revoke)
    URL.revokeObjectURL(a.href)
  }
  const timer=setTimeout(revoke,30000)
  signal.addEventListener('abort',revoke,{once:true})
  a.click()
}
export async function downloadEvidence(projectId:string,file:Evidence,actor:Actor){
  const signal=sessionSignal()
  const res=await checked(await fetch(root+'/'+encodeURIComponent(projectId)+'/files/'+encodeURIComponent(file.id),{headers:headersFor(actor),signal,cache:'no-store',redirect:'error'}),signal)
  const blob=await res.blob()
  signal.throwIfAborted()
  saveBlob(file.name,blob)
}
