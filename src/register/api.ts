import type { Command, NewProject, Project, Evidence, Actor } from './model'
import {isDemo,authHeaders,checked} from './session'
const root=isDemo()?'/api/register':'/api/v1/register'
const headersFor=(actor:Actor,method='GET'):Record<string,string>=>isDemo()?{'x-demo-role':actor}:authHeaders(method)
export async function loadRegister(actor:Actor,etag:string,signal:AbortSignal){
  const headers=headersFor(actor)
  if(etag) headers['If-None-Match']=etag
  const res=await fetch(root,{headers,signal,cache:'no-store'})
  if(res.status===304) return null
  await checked(res)
  const list:Project[]=await res.json()
  if(!Array.isArray(list))throw new Error('Use npm run dev or npm run preview to load the register API.')
  return {list,tag:res.headers.get('ETag')||''}
}
export async function postChange(actor:Actor,id:string,body:Command | {proposal:NewProject;file?: Command['file'];requestId:string}):Promise<Project> {
  const url=id?root+'/'+encodeURIComponent(id):root
  const res=await checked(await fetch(url,{method:'POST',headers:{...headersFor(actor,'POST'),'Content-Type':'application/json'}, body:JSON.stringify(body)}))
  return res.json()
}
export function saveBlob(name:string,data:Blob){
  const a=document.createElement('a')
  a.download=name
  a.href=URL.createObjectURL(data)
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export async function downloadEvidence(projectId:string,file:Evidence,actor:Actor){
  const res=await checked(await fetch(root+'/'+encodeURIComponent(projectId)+'/files/'+encodeURIComponent(file.id),{headers:headersFor(actor)}))
  saveBlob(file.name,await res.blob())
}
