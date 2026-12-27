// A fixed, bounded loopback workload. No arguments can target a live server.
// Requires Node 22.16+ and OpenSSL on PATH. A successful run writes aggregates only.
import assert from 'node:assert/strict'
import { fork, execFileSync } from 'node:child_process'
import { randomBytes, randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs'
import { Agent, request } from 'node:https'
import { createServer } from 'node:net'
import { availableParallelism, platform, tmpdir, totalmem } from 'node:os'
import { join } from 'node:path'
import { monitorEventLoopDelay } from 'node:perf_hooks'
import { DatabaseSync } from 'node:sqlite'
import { setTimeout as pause } from 'node:timers/promises'
import { generateSync } from 'otplib'
import { createRegisterMiddleware } from '../backend/register/index.mjs'
import { openStore } from '../backend/register/store.mjs'
import { states } from '../backend/register/states.mjs'

const host='127.0.0.1', register='/api/v1/register', page=register+'/page?limit=100'
const pairCount=16, rounds=4, base=10080
const scopes=states.flatMap((state,i)=>[0,1].map(j=>({state,district:'Synthetic district '+(2*i+j+1)})))
const board=i=>'Synthetic board '+(i+1)
const round=n=>Math.round(n*10)/10
const mib=n=>round(n/1048576)

// Telemetry uses a private IPC channel and does not add a route to the service.
if (process.send && process.argv.includes('--scale-fixture')) {
  const delay=monitorEventLoopDelay({resolution:10})
  delay.enable()
  process.on('message', op=>{
    if(op==='reset')delay.reset()
    const cpu=process.cpuUsage()
    process.send({cpuMs:(cpu.user+cpu.system)/1000,rssMiB:mib(process.memoryUsage().rss),
      peakMiB:round(process.resourceUsage().maxRSS/1024),eventLoopP99Ms:round(delay.percentile(99)/1e6),
      eventLoopMaxMs:round(delay.max/1e6)})
  })
  process.once('disconnect',()=>process.exit(0))
  await import('../backend/server.mjs')
} else await run()

function proposal(scope,i) {
  return {
    requestId:randomUUID(),
    proposal:{...scope,name:'Synthetic canal '+i,sector:'Irrigation',purpose:'Scale exercise only',due:'2099-01-01',
      parcels:[1,2].map(n=>({village:'Synthetic village '+(i%27),survey:'S-'+i+'-'+n,area:n*1.25,
        familyLinks:n===1?[{code:'TEST-'+i,displaced:true,benefits:['Housing']}]:[]}))},
    file:{name:'Synthetic.pdf',data:'data:application/pdf;base64,'+
      Buffer.from('%PDF-1.4\nSynthetic plan '+i+'\n%%EOF').toString('base64')},
  }
}

// Preparation exercises the encrypted store and workflow with synthetic principals.
// It is deliberately excluded from HTTPS throughput.
function seed(dbPath,key){
  const store=openStore({production:true,dbPath,key})
  const start=performance.now()
  try {
    for(let i=0;i<base;i++){
      const scope={...scopes[i%scopes.length],agency:board(Math.floor(i/scopes.length)%2)}
      const actor='seed-'+i%scopes.length+'-'+scope.agency.slice(-1)
      const p=store.save({...scope,id:actor,email:actor+'@example.test',name:actor,role:'Agency'},undefined,proposal(scope,i))
      if(Math.floor(i/scopes.length)%5===0)store.save({...scope,id:'reviewer',name:'Synthetic reviewer',
        email:'reviewer@example.test',role:'Collector'},p.id,{requestId:randomUUID(),version:1,action:'approve',note:'Synthetic review'})
      if((i+1)%2520===0)console.log('Prepared',i+1,'encrypted projects')
    }
  } finally {store.close()}
  return round(performance.now()-start)
}

async function environment(dir){
  const socket=createServer().listen(0,host)
  await once(socket,'listening')
  const port=socket.address().port
  await new Promise(resolve=>socket.close(resolve))
  const env={PATH:process.env.PATH,SystemRoot:process.env.SystemRoot,NODE_ENV:'production',
    BHUMI_BIND:host,BHUMI_PORT:String(port),BHUMI_ORIGIN:'https://'+host+':'+port,
    BHUMI_KEY_FILE:join(dir,'wrapping.key'),BHUMI_DB_PATH:join(dir,'synthetic.sqlite'),
    BHUMI_TLS_KEY_FILE:join(dir,'tls.key'),BHUMI_CERT_FILE:join(dir,'localhost.crt')}
  const key=randomBytes(32)
  writeFileSync(env.BHUMI_KEY_FILE,key.toString('base64'),{mode:0o600})
  const config=join(dir,'openssl.cnf')
  writeFileSync(config,'[req]\ndistinguished_name=dn\n[dn]\nCN=localhost\n')
  execFileSync('openssl',['req','-config',config,'-x509','-newkey','ec','-pkeyopt','ec_paramgen_curve:prime256v1',
    '-nodes','-subj','/CN=localhost','-days','1','-addext','subjectAltName=IP:'+host,
    '-keyout',env.BHUMI_TLS_KEY_FILE,'-out',env.BHUMI_CERT_FILE],{cwd:dir,windowsHide:true,stdio:'ignore',timeout:15000})
  mkdirSync(join(dir,'dist'))
  writeFileSync(join(dir,'dist','index.html'),'<title>Isolated scale fixture</title>')
  const api=createRegisterMiddleware({production:true,origin:env.BHUMI_ORIGIN,dbPath:env.BHUMI_DB_PATH,key})
  let invitation
  try{ invitation=api.bootstrap('Scale administrator','operator@example.test') }finally{api.close()}
  const seedMs=seed(env.BHUMI_DB_PATH,key)
  return {env,invitation,seedMs}
}

function service(dir,env){
  let server,agent
  const ca=readFileSync(env.BHUMI_CERT_FILE)
  async function start(){
    const then=performance.now()
    agent=new Agent({keepAlive:true,maxSockets:64,maxFreeSockets:64,ca,rejectUnauthorized:true})
    server=fork(new URL(import.meta.url),['--scale-fixture','--production'],{cwd:dir,env,windowsHide:true,
      execArgv:['--max-old-space-size=768'],stdio:['ignore','pipe','inherit','ipc']})
    await new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>reject(Error('HTTPS startup timeout')),30000)
      const fail=()=>{clearTimeout(timer);reject(Error('Isolated server failed to start'))}
      server.once('exit',fail)
      server.once('error',fail)
      server.stdout.on('data',chunk=>{
        if(!chunk.toString().includes('listening'))return
        server.off('exit',fail)
        clearTimeout(timer)
        resolve()
      })
    })
    const ready=await call('/readyz')
    assert.equal(ready.data,'ready')
    return round(performance.now()-then)
  }
  async function close(){
    agent?.destroy()
    if(server?.exitCode===null&&!server.signalCode){
      const stopped=once(server,'exit')
      server.kill()
      await stopped
    }
  }
  async function sample(op='sample'){
    const received=once(server,'message',{signal:AbortSignal.timeout(15000)})
    server.send(op)
    return (await received)[0]
  }
  async function call(path,person,body,status=200,etag){
    const start=performance.now()
    const response=await new Promise((resolve,reject)=>{
      const req=request(env.BHUMI_ORIGIN+path,{
        agent,method:body?'POST':'GET',signal:AbortSignal.timeout(30000),headers:{
          ...(person?{cookie:person.cookie,'x-bhumi-account':person.user.id,'x-csrf-token':person.csrf}:{}),
          ...(body?{'content-type':'application/json',origin:env.BHUMI_ORIGIN}:{}),
          ...(etag?{'if-none-match':etag}:{}),
        },
      },res=>{
        const chunks=[]
        let size=0
        res.on('error',reject)
        res.on('data',chunk=>{
          size+=chunk.length
          if(size>96*1048576)res.destroy(Error('Response exceeded the fixture memory budget'))
          else chunks.push(chunk)
        })
        res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,text:Buffer.concat(chunks).toString(),size}))
      })
      req.on('error',reject)
      req.end(body?JSON.stringify(body):undefined)
    })
    assert.equal(response.status,status,(person?.user.role||'Setup')+' '+path.split('?')[0]+' HTTP '+response.status)
    const data=path==='/readyz'?response.text:response.text?JSON.parse(response.text):null
    if(path==='/api/auth/activate'){
      const raw=response.headers['set-cookie'][0]
      assert.ok(raw.startsWith('__Host-bhumi=')&&raw.includes('; Secure'))
      data.cookie=raw.split(';')[0]
    }
    return {ms:performance.now()-start,status,bytes:response.size,data,etag:response.headers.etag}
  }
  return {start,close,sample,call}
}

async function staff(call,invitation){
  const activate=async ({token})=>{
    const {secret}=(await call('/api/auth/enroll',null,{token})).data
    return (await call('/api/auth/activate',null,{token,password:'Temporary '+randomUUID(),code:generateSync({secret})})).data
  }
  const admin=await activate(invitation)
  const clients=[]
  const invite=async (role,scope={})=>{
    const input={...scope,role,name:'Synthetic '+role,email:'user'+clients.length+'@example.test'}
    const user=await activate((await call('/api/auth/invite',admin,input)).data)
    clients.push(user)
    return user
  }
  for(const role of ['Agency','Collector','State'])for(let i=0;i<pairCount;i++)
    await invite(role,{...scopes[i*2],agency:board(0)})
  for(const role of ['National','Auditor'])for(let i=0;i<3;i++)await invite(role)
  await call('/api/auth/logout',admin,{})
  assert.equal(new Set(clients.map(c=>c.user.id)).size,54)
  return clients
}

function summary(values){
  const sorted=values.toSorted((a,b)=>a-b)
  const rank=p=>round(sorted[Math.ceil(p*sorted.length)-1])
  return {count:sorted.length,p50:rank(.5),p95:rank(.95),p99:rank(.99),maximum:rank(1)}
}

function validatePage(client,result){
  const {projects,nextCursor,tag}=result.data
  assert.ok(Array.isArray(projects)&&projects.length<=100)
  assert.ok(nextCursor===null||(typeof nextCursor==='string'&&nextCursor.length>0))
  assert.ok(typeof tag==='string'&&tag)
  const u=client.user
  for(const p of projects){
    if(u.state)assert.ok(p.state===u.state)
    if(u.district)assert.ok(p.district===u.district)
    if(u.agency)assert.ok(p.agency===u.agency)
    if(!['Agency','Collector'].includes(u.role))assert.ok(!p.parcels.some(t=>t.familyLinks))
  }
  return projects
}

async function run(){
  const dir=mkdtempSync(join(tmpdir(),'bhumi-scale-'))
  let api
  try{
    const {env,invitation,seedMs}=await environment(dir)
    api=service(dir,env)
    const {call}=api
    const startupMs=await api.start()
    const clients=await staff(call,invitation)
    const national=clients.find(c=>c.user.role==='National')
    console.log('Activated',clients.length,'synthetic clients and warmed the production HTTPS service')
    const phases=[]
    async function phase(name,fn){
      await api.sample('reset')
      await pause(25) // Let the server's event-loop delay monitor collect an idle tick.
      const before=await api.sample()
      const started=performance.now(),latencies=[],groups={},statuses={}
      let bytes=0,inflight=0,peak=0
      const measure=async (type,...args)=>{
        peak=Math.max(peak,++inflight)
        try{
          const result=await call(...args)
          latencies.push(result.ms)
          const bucket=groups[type]??=[]
          bucket.push(result.ms)
          statuses[result.status]=(statuses[result.status]??0)+1
          bytes+=result.bytes
          return result
        }finally{inflight--}
      }
      await fn(measure)
      const duration=performance.now()-started
      await pause(25)
      const after=await api.sample()
      const stats={name,latencyMs:summary(latencies),elapsedMs:round(duration),maxInFlight:peak,
        requestsPerSecond:round(1000*latencies.length/duration),responseBodyBytes:bytes,statuses,
        operationLatencyMs:Object.fromEntries(Object.entries(groups).map(([key,values])=>[key,summary(values)])),
        resources:{serverCpuMs:round(after.cpuMs-before.cpuMs),endRssMiB:after.rssMiB,
          cumulativePeakRssMiB:after.peakMiB,eventLoopP99Ms:after.eventLoopP99Ms,eventLoopMaxMs:after.eventLoopMaxMs}}
      phases.push(stats)
      console.log(name,stats.latencyMs.count,'requests, p95',stats.latencyMs.p95,'ms')
    }
    const tags=new Map(),sync=new Map(),submitted=[]
    let first
    const waves=async (count,fn)=>{
      for(let i=0;i<count;i++)await Promise.all(clients.map((c,index)=>fn(c,index,i)))
    }
    await phase('firstPage',async query=>{
      await waves(4,async c=>{
        const result=await query('list',page,c)
        assert.ok(validatePage(c,result).length)
        assert.ok(result.etag)
        tags.set(c,result.etag)
        assert.ok(result.data.sync)
        sync.set(c,result.data.sync)
        if(c===national)first=result
      })
    })
    await phase('unchanged',async query=>{
      await waves(12,async c=>{
        const result=await query('poll',page,c,null,304,tags.get(c))
        assert.equal(result.bytes,0)
      })
    })
    const approved={version:1,note:'Synthetic review',action:'approve'}
    const visible=[]
    await phase('mixed',async query=>{
      const read=async c=>validatePage(c,await query('list',page,c))
      for(let i=0;i<rounds;i++){
        const plans=clients.slice(0,pairCount).map((_,j)=>proposal({...scopes[j*2],agency:board(0)},base+i*pairCount+j))
        const created=[],start=[]
        await waves(1,async (c,j)=>{
          if(j>=pairCount)return read(c)
          start[j]=performance.now()
          const result=await query('submit',register,c,plans[j])
          created[j]=result.data.id
          submitted.push(result.data.id)
        })
        await waves(1,async (c,j)=>{
          if(j<pairCount){
            const duplicate=await query('duplicate',register,c,plans[j])
            assert.equal(duplicate.data.id,created[j])
          }else if(j<2*pairCount){
            const updated=await query('collectorChangedPage',page,c,null,200,tags.get(c))
            const matches=validatePage(c,updated).filter(p=>p.id===created[j-pairCount])
            assert.equal(matches.length,1)
            assert.equal(matches[0].version,1)
            assert.notEqual(updated.etag,tags.get(c))
            visible.push(performance.now()-start[j-pairCount])
            tags.set(c,updated.etag)
          }else await read(c)
        })
        await waves(1,async (c,j)=>{
          if(c.user.role!=='Collector')return read(c)
          const result=await query('approve',register+'/'+created[j-pairCount],c,{...approved,requestId:randomUUID()})
          assert.equal(result.data.stage,'Approved')
          assert.equal(result.data.version,2)
        })
      }
      assert.equal(new Set(submitted).size,rounds*pairCount)
    })
    await phase('denials',async query=>{
      await Promise.all(clients.slice(0,pairCount).map(async (agency,i)=>{
        const collector=clients[pairCount+i]
        const action=()=>({...approved,requestId:randomUUID()})
        await query('roleDenied',register+'/'+submitted[i],agency,action(),403)
        await query('otherDistrict',register+'/'+submitted[(i+1)%pairCount],collector,action(),404)
        await query('stale',register+'/'+submitted[i],collector,action(),409)
        await query('otherAccountCursor',page+'&cursor='+encodeURIComponent(first.data.nextCursor),agency,null,400)
        await query('otherAccountSync',page+'&since='+encodeURIComponent(first.data.sync),collector,null,400)
      }))
    })
    await phase('changedOnly',async query=>{
      await waves(1,async (c,index)=>{
        const result=await query('changes',page+'&since='+encodeURIComponent(sync.get(c)),c)
        assert.equal(result.data.partial,true)
        assert.equal(result.data.nextCursor,null)
        const rows=validatePage(c,result)
        const expected=submitted.filter((_,i)=>!c.user.state||i%pairCount===index%pairCount)
        assert.deepEqual(rows.map(p=>p.id).sort(),expected.sort())
        assert.ok(rows.every(p=>p.version===2&&p.stage==='Approved'))
        tags.set(c,result.etag)
      })
    })
    await phase('continueAcrossWrites',async query=>{
      const ids=new Set()
      let current=first
      for(let i=0;i<=Math.ceil(base/100);i++){
        assert.equal(current.data.tag,first.data.tag)
        for(const p of validatePage(national,current)){
          assert.ok(!ids.has(p.id))
          ids.add(p.id)
        }
        if(!current.data.nextCursor)break
        current=await query('nextPage',page+'&cursor='+encodeURIComponent(current.data.nextCursor),national)
      }
      assert.equal(ids.size,base)
      assert.ok(submitted.every(id=>!ids.has(id)))
      const latest=await query('refresh',page,national,null,200,first.etag)
      assert.notEqual(latest.etag,first.etag)
      const newest=new Set(validatePage(national,latest).map(p=>p.id))
      assert.ok(submitted.every(id=>newest.has(id)))
    })
    await phase('fullNationalRead',async query=>{
      const all=(await query('all',register,national)).data
      assert.equal(all.length,base+submitted.length)
      assert.equal(new Set(all.map(p=>p.id)).size,all.length)
      assert.ok(all.slice(0,submitted.length).every(p=>p.version===2&&p.stage==='Approved'))
    })
    await phase('sustainedReads',async query=>{
      const deadline=performance.now()+45000
      await Promise.all(clients.map(async (client,index)=>{
        for(let n=0;n<2000&&performance.now()<deadline;n++){
          if((index+n)%3===0)validatePage(client,await query('list',page,client))
          else assert.equal((await query('poll',page,client,null,304,tags.get(client))).bytes,0)
        }
      }))
    })
    await api.close()
    const restartMs=await api.start()
    const recovered=validatePage(national,await call(page,national))
    const seen=new Set(recovered.filter(p=>p.version===2&&p.stage==='Approved').map(p=>p.id))
    assert.ok(submitted.every(id=>seen.has(id)))
    await api.close()
    const db=new DatabaseSync(env.BHUMI_DB_PATH,{readOnly:true})
    const counts={}
    try{
      assert.equal(db.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
      assert.equal(db.prepare('PRAGMA foreign_key_check').get(),undefined)
      for(const table of ['projects','documents','receipts','audit'])counts[table]=db.prepare('SELECT COUNT(*) AS n FROM '+table).get().n
      assert.equal(counts.projects,base+submitted.length)
      assert.equal(counts.documents,counts.projects)
    }finally{db.close()}
    const report={completedAt:new Date().toISOString(),runtime:{node:process.version,platform:platform(),
        availableParallelism:availableParallelism(),memoryMiB:mib(totalmem())},
      setup:{seedProjects:base,parcelsPerProject:2,statesAndUTs:states.length,syntheticDistricts:scopes.length,
        activeClients:clients.length,seedMs,startupMs,restartMs},
      measured:{requests:phases.reduce((n,p)=>n+p.latencyMs.count,0),unexpectedResponses:0,submissions:submitted.length,
        replayedSubmissions:submitted.length,approvals:submitted.length,collectorVisibilityMs:summary(visible),phases},
      persistence:{...counts,integrity:'ok',restartVerified:seen.size>=submitted.length,
        databaseMiB:mib(statSync(env.BHUMI_DB_PATH).size)}}
    mkdirSync(new URL('../output/',import.meta.url),{recursive:true})
    writeFileSync(new URL('../output/scale-test.json',import.meta.url),JSON.stringify(report,null,2)+'\n')
    console.log('PASS',report.measured.requests,'HTTPS requests,',counts.projects,'projects,',counts.documents,'documents, restart verified')
  }finally{
    await api?.close()
    for(const item of readdirSync(dir,{withFileTypes:true})){
      if(item.name==='dist'&&item.isDirectory()){
        for(const filename of readdirSync(join(dir,'dist')))unlinkSync(join(dir,'dist',filename))
        rmdirSync(join(dir,'dist'))
      }else if(item.isFile())unlinkSync(join(dir,item.name))
    }
    rmdirSync(dir)
  }
}
