import react from '@vitejs/plugin-react'
import { defineConfig, type ViteDevServer, type PreviewServer } from 'vite'
import { createReadStream, existsSync } from 'node:fs'
import { createRegisterMiddleware } from './backend/register/index.mjs'

function mountRegister(server: ViteDevServer | PreviewServer) {
  if(process.env.NODE_ENV==='production' && (process.env.BHUMI_DB_PATH||process.env.BHUMI_KEY_FILE)) throw Error('Use npm start for production.')
  const register = createRegisterMiddleware()
  server.middlewares.use(register)
  server.httpServer?.once('close', () => register.close())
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
  plugins: [react(), { name:'bhumi-register', configureServer: mountRegister, configurePreviewServer: mountRegister }],
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.local-data/**', '**/*.sqlite*','**/*.dpapi','**/*.key','**/secrets/**'] },
    watch: { ignored: ['**/.local-data/**'] },
  },
})
