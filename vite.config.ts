import tailwind from '@tailwindcss/vite'
import { defineConfig, type PreviewServer, type ViteDevServer } from 'vite'
import { serveActivity } from './netlify/lib/leetcode'
import { existsSync, readFileSync } from 'node:fs'

const resumeSource = '/Resume/Aathi_Sathguru_Professional_Resume.pdf'
const resumeFile = 'public' + resumeSource
const pdf = existsSync(resumeFile) ? readFileSync(resumeFile) : null
const available = pdf?.toString('ascii', 0, 5) === '%PDF-' && pdf.includes('%%EOF')
if (!available) console.warn(`Missing or invalid ${resumeFile}. Resume download disabled.`)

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
  define: {
    'import.meta.env.RESUME_AVAILABLE': JSON.stringify(available),
    'import.meta.env.RESUME_URL': JSON.stringify(resumeSource),
  },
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
      name: 'leetcode-profile',
      configureServer: activity,
      configurePreviewServer: activity,
    },
  ],
})
