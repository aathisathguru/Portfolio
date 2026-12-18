import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { loadEnv } from 'vite'
import { projects, profile } from './src/data.ts'
const env = loadEnv('production', process.cwd())
function publicOrigin(value) {
  if (!value) return ''
  let url
  try {
    url = new URL(value)
  } catch {
    throw Error('Invalid site URL')
  }
  const host = url.hostname.replace(/\.$/, '')
  if (host === 'localhost' || host.endsWith('.localhost') ||
      host.startsWith('127.') || host === '[::1]' || host === '0.0.0.0') return ''
  if (url.protocol !== 'https:' || url.username || url.password ||
      url.pathname !== '/' || url.search || url.hash)
    throw Error('Use a public HTTPS origin for the site URL')
  return url.origin
}
const origin = publicOrigin(env.VITE_SITE_URL) || publicOrigin(process.env.URL)
if (!origin && process.env.CONTEXT === 'production')
  throw Error('Missing public production origin')
const html = readFileSync('dist/index.html', 'utf8')
const URLs = []
for (const path of ['/', ...projects.map((p) => '/projects/' + p.slug)]) {
  const folder = 'dist' + path
  const project = projects.find((p) => path === '/projects/' + p.slug)
  if (project && !/^[a-z0-9-]+$/.test(project.slug))
    throw Error('Invalid project slug')
  mkdirSync(folder, { recursive: true })
  let page = html
  if (project) {
    const title =
      project.title
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('"', '&quot;') +
      ' | ' +
      profile.title
    const description = project.description.replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;').replaceAll('"', '&quot;')
    page = page
      .replace(/((?:name="description"|property="og:description")\s+content=")[^"]*/g,
        (_, prefix) => prefix + description)
      .replace(/<title>.*?<\/title>/s, () => '<title>' + title + '</title>')
      .replace(
        /property="og:title"\s+content="[^"]+"/,
        () => 'property="og:title" content="' + title + '"',
      )
    if (
      !page.includes('<title>' + title + '</title>') ||
      !page.includes('property="og:title" content="' + title + '"')
    )
      throw Error('Project title missing')
  }
  if (origin) {
    URLs.push(origin + path)
    page = page
      .replace('content="/share.png"', 'content="' + origin + '/share.png"')
      .replace(
        '<head>',
        '<head><link rel="canonical" href="' +
          origin +
          path +
          '"><meta property="og:url" content="' +
          origin +
          path +
          '">',
      )
  }
  writeFileSync(folder + '/index.html', page)
}
if (origin) {
  writeFileSync(
    'dist/sitemap.xml',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      URLs.map((u) => '<url><loc>' + u + '</loc></url>').join('') +
      '</urlset>',
  )
  writeFileSync(
    'dist/robots.txt',
    readFileSync('public/robots.txt', 'utf8') +
      '\nSitemap: ' +
      origin +
      '/sitemap.xml\n',
  )
}
