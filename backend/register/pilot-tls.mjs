// Private Docker rehearsal only. The host owns the signing keys. The register
// receives a read-only directory of server identities and a public trust anchor.
import {X509Certificate,createPrivateKey} from 'node:crypto'
import {lstatSync,readFileSync,readlinkSync} from 'node:fs'
import {createServer} from 'node:https'
import {join} from 'node:path'
import {createSecureContext} from 'node:tls'

export function pilotDirectory(env,production){
  if(env.BHUMI_PILOT_TLS!=='1')return
  const dir='/run/pilot-tls'
  if(!production||env.BHUMI_ORIGIN!=='https://localhost:8443'||env.BHUMI_TLS_PROXY==='1'||
    env.BHUMI_CERT_FILE!==dir+'/current/localhost.crt'||env.BHUMI_TLS_KEY_FILE!==dir+'/current/localhost.key'||
    env.NODE_EXTRA_CA_CERTS!==dir+'/root.crt')throw Error('Automatic TLS requires the private localhost Docker pilot.')
  return dir
}

function check(ok){
  if(!ok)throw Error('Invalid local certificate')
}
function certificates(pem,count){
  const text=pem.toString().trim().replace(/\r\n/g,'\n')
  const blocks=text.match(/-----BEGIN CERTIFICATE-----[A-Za-z0-9+/=\n]+-----END CERTIFICATE-----/g)
  check(blocks?.length===count&&blocks.join('\n')===text.replace(/\n+/g,'\n'))
  return blocks.map(block=>new X509Certificate(block))
}
function signedBy(child,issuer){
  return child.issuer===issuer.subject&&child.checkIssued(issuer)&&child.verify(issuer.publicKey)
}

// Also used before the Windows setup client sends credentials. It pins the
// exact server certificate in addition to normal HTTPS chain validation.
export function pilotCertificates(pem,rootPem,allowExpiredLeaf=false){
  const legacy=rootPem===undefined
  const [cert,issuer]=certificates(pem,legacy?1:2)
  const now=Date.now()
  check(!cert.ca&&cert.subject==='CN=localhost'&&cert.subjectAltName==='DNS:localhost, IP Address:127.0.0.1'&&
    cert.checkHost('localhost')&&Date.parse(cert.validFrom)<=now&&(allowExpiredLeaf||Date.parse(cert.validTo)>now+3600000))
  if(legacy){
    check(cert.issuer===cert.subject&&cert.verify(cert.publicKey))
    return {cert,root:cert}
  }
  const [root]=certificates(rootPem,1)
  const id=/^CN=BhumiSetu Pilot Root ([a-f0-9]{16})$/.exec(root.subject)?.[1]
  check(id&&issuer.subject==='CN=BhumiSetu Pilot Issuer '+id&&
    [issuer,root].every(c=>c.ca&&Date.parse(c.validFrom)<=now&&Date.parse(c.validTo)>now+3600000)&&
    [cert,issuer,root].every(c=>c.keyUsage?.length===1&&c.keyUsage[0]==='1.3.6.1.5.5.7.3.1')&&
    signedBy(root,root)&&signedBy(issuer,root)&&signedBy(cert,issuer))
  return {cert,root}
}

export function createPilotServer(dir,respond){
  // Hold the initial trust anchor in memory. Only read a complete immutable
  // generation, even if the host switches "current" between the two reads.
  const root=readFileSync(join(dir,'root.crt'))
  function generation(){
    const name=readlinkSync(join(dir,'current'))
    check(/^v-[a-f0-9]{24}$/.test(name))
    return join(dir,name)
  }
  function options(folder,initial=false){
    const chain=join(folder,'localhost.crt'),keyFile=join(folder,'localhost.key')
    check(lstatSync(folder).isDirectory()&&lstatSync(chain).isFile()&&lstatSync(keyFile).isFile())
    const pem=readFileSync(chain)
    const {cert}=pilotCertificates(pem,root,initial)
    const key=readFileSync(keyFile)
    check(cert.checkPrivateKey(createPrivateKey(key)))
    return {cert:pem,key,minVersion:'TLSv1.2'}
  }
  let active=generation(),warned=false
  // A machine returning after a long shutdown may boot before its timer.
  // Clients still enforce expiry while waiting for the host to renew.
  const server=createServer(options(active,true),respond)
  const timer=setInterval(()=>{
    try{
      const next=generation()
      if(next!==active){
        const candidate=options(next)
        createSecureContext(candidate)
        server.setSecureContext(candidate)
        active=next
        console.log('Reloaded the Docker pilot HTTPS certificate.')
      }
      warned=false
    }catch{
      if(!warned)console.error('Pilot TLS reload failed. Keeping the previous certificate and retrying.')
      warned=true
    }
  },3000).unref()
  server.once('close',()=>clearInterval(timer))
  return server
}
