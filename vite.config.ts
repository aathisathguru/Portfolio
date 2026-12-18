import tailwind from '@tailwindcss/vite'
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import { serveActivity } from './netlify/lib/leetcode'
import { existsSync, readFileSync } from 'node:fs'

const source = '/Resume/Aathi_Sathguru_Professional_Resume.pdf'
const filename = 'Aathi_Sathguru_Resume.pdf'
const path = 'public' + source
const pdf = existsSync(path) ? readFileSync(path) : null
const available = pdf?.toString('ascii', 0, 5) === '%PDF-' && pdf.includes('%%EOF')
if (!available) console.warn(`Missing or invalid ${path}. Resume download disabled.`)

function activity(server: ViteDevServer | PreviewServer) {
  server.middlewares.use('/api/leetcode', async (req, res) => {
    if (req.method !== 'GET') {
      res.statusCode = 405
      res.end()
      return
    }
    const result = await serveActivity(
      new URL(req.url || '/', 'http://localhost'),
    )
    res.statusCode = result.status
    result.headers.forEach((value, key) => res.setHeader(key, value))
    res.end(await result.text())
  })
}
export default defineConfig({
  define: { 'import.meta.env.RESUME_AVAILABLE': JSON.stringify(available) },
  build: {
    rollupOptions: {
      onwarn(warning, warn) {
        if (
          warning.code === 'MODULE_LEVEL_DIRECTIVE' &&
          warning.message.includes('use client')
        )
          return
        warn(warning)
      },
    },
  },
  plugins: [
    tailwind(),
    {
      name: 'resume-download',
      configureServer(server) {
        server.middlewares.use((req, _res, next) => {
          if (available && req.url === '/' + filename) req.url = source
          next()
        })
      },
      generateBundle() {
        if (available && pdf)
          this.emitFile({ type: 'asset', fileName: filename, source: pdf })
      },
    },
    {
      name: 'leetcode-profile',
      configureServer: activity,
      configurePreviewServer: activity,
    },
  ],
})
