import {createConnection} from 'node:net'
import {RegisterError} from './workflow.mjs'

const offline=()=>new RegisterError(503,'File screening is unavailable. No document was released. Retry later.')

// An operator-controlled local socket only. Only the validated file contents
// enter clamd, without any staff, case, file name or session metadata.
export function createScreening(path){
  if(typeof path!=='string'||!(path.startsWith('/')||path.startsWith('\\\\.\\pipe\\')))
    throw Error('Use an absolute ClamAV socket path.')
  let active=0
  async function call(bytes){
    if(active>=6)throw offline()
    active++
    try{
      return await new Promise((resolve,reject)=>{
        const socket=createConnection({path})
        let reply=''
        const end=error=>{
          clearTimeout(timer)
          socket.destroy()
          if(error)reject(error)
          else resolve(true)
        }
        const timer=setTimeout(()=>end(offline()),bytes?10000:2000)
        socket.on('error',()=>end(offline()))
        socket.on('end',()=>end(offline()))
        socket.on('data',block=>{
          reply+=block.toString('utf8')
          if(reply.length>1024)return end(offline())
          if(!reply.includes('\0'))return
          if(reply===(bytes?'stream: OK\0':'PONG\0'))return end()
          if(bytes&&/^stream: [^\0]+ FOUND\0$/.test(reply))
            return end(new RegisterError(422,'Document blocked by file screening. Contact your security team.'))
          end(offline())
        })
        socket.once('connect',()=>{
          if(!bytes){socket.write('zPING\0');return}
          const size=Buffer.alloc(4)
          size.writeUInt32BE(bytes.length)
          socket.write('zINSTREAM\0')
          socket.write(size)
          socket.write(bytes)
          socket.write(Buffer.alloc(4))
        })
      })
    }finally{active--}
  }
  return {scan:bytes=>call(bytes),ready:()=>call().catch(()=>false)}
}
