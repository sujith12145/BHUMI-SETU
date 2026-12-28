import react from '@vitejs/plugin-react'
import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite'
import { createReadStream, existsSync, readFileSync } from 'node:fs'
import { createRegisterMiddleware } from './backend/register/index.mjs'

// Keep the historical datasets under public/data out of the app shell.
const shell = new Map([
  ['favicon.svg', 'image/svg+xml'],
  ['manifest.json', 'application/manifest+json'],
  ['sw.js', 'text/javascript'],
])
function mountRegister(server: ViteDevServer | PreviewServer) {
  if(process.env.NODE_ENV==='production' && (process.env.BHUMI_DB_PATH||process.env.BHUMI_KEY_FILE)) throw Error('Use npm start for production.')
  const register = createRegisterMiddleware()
  server.middlewares.use(register)
  server.httpServer?.once('close', () => register.close())
  server.middlewares.use((req,res,next)=>{
    const name=req.url?.split('?')[0].slice(1)??''
    const mime=shell.get(name)
    if(!mime)return next()
    res.setHeader('Content-Type',mime)
    res.setHeader('X-Content-Type-Options','nosniff')
    res.end(readFileSync('public/'+name))
  })
  server.middlewares.use('/proposal.pdf', (_req, res, next) => {
    const file = 'output/pdf/BHUMI-SETU-Proposal.pdf'
    if(!existsSync(file)) return next()
    res.setHeader('Content-Type', 'application/pdf')
    createReadStream(file).on('error',next).pipe(res)
  })
}

// https://vite.dev/config/
export default defineConfig({
  define: { __DEMONSTRATION__: 'false' },
  publicDir: false,
  plugins: [react(), {
    name:'bhumi-register', configureServer: mountRegister, configurePreviewServer: mountRegister,
    generateBundle(){
      for(const fileName of shell.keys())this.emitFile({type:'asset',fileName,source:readFileSync('public/'+fileName)})
    },
  }],
  preview: {cors:false},
  server: {
    cors:false,
    fs: { deny: [
      '**/.env', '**/.env.*', '**/*.{crt,pem,pfx,p12,key,dpapi,db,log,bak,zip,gz,har,dump,pyc}',
      '**/.git/**','**/.local-data/**','**/*.sqlite*','**/secrets/**','**/backups/**','**/public/data/**',
      '**/backend/**','**/output/**','**/supabase/**','**/data/datasets/**','**/.npmrc',
    ] },
    watch: { ignored: ['**/.local-data/**'] },
  },
})
