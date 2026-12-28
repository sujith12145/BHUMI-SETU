import type {Actor} from './model'
declare const __DEMONSTRATION__: boolean
export const isDemo=()=>typeof __DEMONSTRATION__!=='undefined' && __DEMONSTRATION__
export type User={id:string;name:string;email:string;role:Actor|'Admin';state:string;district:string;agency:string}
export type Session={user:User|null;csrf:string;expiresAt:number;setup:boolean;draftKey?:string;localPairing?:boolean;setupExpiresAt?:number|null}
export const signedOut:Session={user:null,csrf:'',expiresAt:0,setup:false}
let session=signedOut
// Keep the same lifetime across activity heartbeats, but stop requests,
// downloads and draft reads belonging to a closed or replaced session.
let lifetime=new AbortController()
export const sessionSignal=()=>lifetime.signal
export function stopSessionRequests(){
  lifetime.abort()
  lifetime=new AbortController()
}
export function remember(value:Session){
  if(value===signedOut||session.csrf!==value.csrf||session.user?.id!==value.user?.id){
    stopSessionRequests()
  }
  session=value
}
export const currentUser=()=>session.user
export function authHeaders(method='GET'):Record<string,string>{
  return {...(session.user?{'x-bhumi-account':session.user.id}:{}),
    ...(method==='POST'?{'Content-Type':'application/json','x-csrf-token':session.csrf}:{})}
}
export function endSession(){
  remember(signedOut)
  window.dispatchEvent(new Event('bhumi:ended'))
}
export async function checked(response:Response,signal?:AbortSignal){
  signal?.throwIfAborted()
  if(response.ok)return response
  if(response.status===401 && session.user) endSession()
  const info=await response.json().catch(()=>null)
  throw Error(info?.error||'Unable to reach the register. Please try again.')
}
export async function requestJSON<T>(path:string, body?:object):Promise<T>{
  const method=body?'POST':'GET'
  const signal=sessionSignal()
  const res=await checked(await fetch(path,{method,signal,cache:'no-store',credentials:'same-origin',redirect:'error',
    headers:authHeaders(method),body:body?JSON.stringify(body):undefined}),signal)
  const result=await res.json()
  signal.throwIfAborted()
  return result
}
export function authRequest<T>(path:string,body?:object){
  return requestJSON<T>('/api/auth/'+path,body)
}
function encode(bytes:Uint8Array){
  let raw=''
  for(let i=0;i<bytes.length;i+=8192)raw+=String.fromCharCode(...bytes.subarray(i,i+8192))
  return btoa(raw)
}
const decode=(b64:string)=>Uint8Array.from(atob(b64),ch=>ch.charCodeAt(0))
function surveyKey(){
  if(!session.draftKey||session.user?.role!=='Surveyor')throw Error('Sign in as a field surveyor to read this draft.')
  return crypto.subtle.importKey('raw',decode(session.draftKey),'AES-GCM',false,['encrypt','decrypt'])
}
export async function protectDraft(value:{key:string;value:unknown}){
  const signal=sessionSignal()
  if(!session.user||!value.key.startsWith(session.user.id+':'))throw Error('Sign in with the account that started this survey.')
  const iv=crypto.getRandomValues(new Uint8Array(12))
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},await surveyKey(),new TextEncoder().encode(JSON.stringify(value)))
  signal.throwIfAborted()
  return encode(iv)+'.'+encode(new Uint8Array(encrypted))
}
export async function readDraft<T>(blob:string):Promise<T>{
  const signal=sessionSignal()
  const [iv,data]=blob.split('.')
  const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(iv)},await surveyKey(),decode(data))
  signal.throwIfAborted()
  return JSON.parse(new TextDecoder().decode(bytes))
}
