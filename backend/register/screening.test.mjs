import assert from 'node:assert/strict'
import {randomBytes,randomUUID} from 'node:crypto'
import {once} from 'node:events'
import {createServer} from 'node:net'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Readable} from 'node:stream'
import test from 'node:test'
import {generateSync} from 'otplib'
import {createRegisterMiddleware} from './index.mjs'
import {createScreening} from './screening.mjs'

const endpoint=()=>process.platform==='win32'?'\\\\.\\pipe\\bhumi-'+randomUUID():join(tmpdir(),'bhumi-'+randomUUID()+'.sock')
const clean='stream: OK\0'
const flagged='stream: Synthetic-Signature FOUND\0'
const document=Buffer.from('%PDF-1.4\nSynthetic document\n%%EOF')

// Local IPC only. Wait for the complete frame even if its writes arrive separately.
async function scanner(t){
  const path=endpoint()
  const sockets=new Set()
  const requests=[]
  const replies=[]
  const server=createServer(socket=>{
    sockets.add(socket)
    socket.once('close',()=>sockets.delete(socket))
    let frame=Buffer.alloc(0)
    socket.on('data',chunk=>{
      frame=Buffer.concat([frame,chunk])
      if(frame.length<6)return
      if(frame.toString('ascii',0,6)!=='zPING\0'&&(frame.length<14||frame.length<18+frame.readUInt32BE(10)))return
      requests.push(frame)
      const reply=replies.shift()
      if(typeof reply==='function')reply(socket)
      else socket.end(reply)
    })
  })
  server.listen(path)
  await once(server,'listening')
  t.after(async()=>{
    for(const socket of sockets)socket.destroy()
    await new Promise(resolve=>server.close(resolve))
  })
  return {screen:createScreening(path),requests,replies}
}

test('scanner sends only the ping or length-prefixed binary content and accepts complete replies',async t=>{
  const {screen,requests,replies}=await scanner(t)
  const bytes=Buffer.concat([Buffer.alloc(256),Buffer.of(255,0,42)])
  replies.push('PONG\0',socket=>{
    socket.write('stream: O')
    setImmediate(()=>socket.end('K\0'))
  })
  assert.equal(await screen.ready(),true)
  assert.equal(await screen.scan(bytes),true)
  assert.deepEqual(requests,[
    Buffer.from('zPING\0'),
    Buffer.concat([Buffer.from('zINSTREAM\0'),Buffer.of(0,0,1,3),bytes,Buffer.alloc(4)]),
  ])
})

test('scanner rejects nonlocal configuration and treats an absent service as unavailable',async()=>{
  for(const path of [undefined,'clamd.sock','tcp://localhost:3310'])assert.throws(()=>createScreening(path),/socket path/)
  const screen=createScreening(endpoint())
  assert.equal(await screen.ready(),false)
  await assert.rejects(screen.scan(document),{status:503})
})

test('only a complete clean verdict releases a document, and errors do not exhaust the scan slots',async t=>{
  const {screen,replies}=await scanner(t)
  replies.push(clean,flagged)
  assert.equal(await screen.ready(),false)
  await assert.rejects(screen.scan(document),{status:422})
  for(const reply of ['','stream: OK','PONG\0','stream: ERROR\0','OK\0','x'.repeat(1025)+'\0','stream: OK\n\0']){
    replies.push(reply)
    await assert.rejects(screen.scan(document),{status:503})
  }
  replies.push(clean)
  assert.equal(await screen.scan(document),true)
})

test('blocked or unavailable screening prevents storage and download, with an audit entry for each refusal',async t=>{
  const {screen,replies}=await scanner(t)
  const api=createRegisterMiddleware({dbPath:':memory:',key:randomBytes(32),screening:screen})
  t.after(()=>api.close())
  async function call(path,session,body,status=200){
    const req=Readable.from(body?[Buffer.from(JSON.stringify(body))]:[])
    req.url='/api/'+path
    req.method=body?'POST':'GET'
    req.headers={host:'localhost',origin:'http://localhost','content-type':'application/json',...session}
    const headers={}
    const res={statusCode:200,setHeader(key,value){headers[key]=value},end(data){this.data=data}}
    await api(req,res)
    assert.equal(res.statusCode,status,path)
    if(Buffer.isBuffer(res.data))return res.data
    const result=JSON.parse(res.data)
    if(path==='auth/activate')return {cookie:headers['Set-Cookie'].split(';')[0],'x-csrf-token':result.csrf}
    return result
  }
  async function activate({token}){
    const {secret}=await call('auth/enroll',null,{token})
    return call('auth/activate',null,{token,code:generateSync({secret}),password:randomUUID()})
  }
  const admin=await activate(api.bootstrap('Admin','admin@example.test'))
  const scope={agency:'Canal board',state:'Gujarat',district:'Anand'}
  const agency=await activate(await call('auth/invite',admin,{name:'Agency user',email:'staff@example.test',role:'Agency',...scope}))
  const path='v1/register'
  const submission={
    requestId:randomUUID(),file:{name:'Private.pdf',data:'data:application/pdf;base64,'+document.toString('base64')},
    proposal:{...scope,name:'Test canal',purpose:'Synthetic project',sector:'Irrigation',due:'2098-02-01',
      parcels:[{village:'North',survey:'1A',area:2.25,familyLinks:[]}]},
  }
  replies.push(flagged,'stream: ERROR\0',clean,flagged,'',clean)
  for(const status of [422,503]){
    const response=await call(path,agency,submission,status)
    assert.doesNotMatch(response.error,/Synthetic-Signature|Private\.pdf/)
    assert.deepEqual(await call(path,agency),[])
  }
  const project=await call(path,agency,submission)
  const download=path+'/'+project.id+'/files/'+project.documents[0].id
  for(const status of [422,503]){
    const response=await call(download,agency,null,status)
    assert.match(response.error,/screening/i)
  }
  assert.deepEqual(await call(download,agency),document)
  const {events}=await call('auth/audit',admin)
  for(const action of ['file.blocked','file.unavailable'])assert.equal(events.filter(e=>e.action===action).length,2)
  assert.equal(events.filter(e=>e.action==='download').length,1)
  assert.equal(replies.length,0)
})
