import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useLocation,
} from 'react-router-dom'
import { MotionConfig, motion } from 'framer-motion'
import { projects, profile } from './data'
import Home from './Home'
import './style.css'
const Case = lazy(() => import('./Case'))
const title = profile.title + ' | Software Developer & AI Engineer Portfolio'
const canonical = document.querySelector<HTMLLinkElement>('link[rel=canonical]')
const site = canonical && new URL(canonical.href).origin
const description = document.querySelector<HTMLMetaElement>('meta[name=description]')
const homeDescription = 'Explore the portfolio of ' + profile.title +
  ', an aspiring Software Developer and AI Engineer, showcasing technical projects, certifications, coding skills, and professional development.'
class Boundary extends Component<{ children: ReactNode }> {
  state = { error: false }
  static getDerivedStateFromError() {
    return { error: true }
  }
  render() {
    return this.state.error ? (
      <main>
        Page unavailable. <a href="/">Reload portfolio</a>
      </main>
    ) : (
      this.props.children
    )
  }
}
function App() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    const path = pathname.replace(/\/$/, '')
    const project = projects.find((p) => path === '/projects/' + p.slug)
    const missing = !!path && !project
    document.title = missing ? 'Page not found' : project ? project.title + ' | ' + profile.title : title
    if (description) description.content = project?.description || homeDescription
    const meta = (name: string) =>
      document.querySelector<HTMLMetaElement>('meta[property="og:' + name + '"]')
    meta('title')?.setAttribute('content', document.title)
    meta('description')?.setAttribute('content', project?.description || homeDescription)
    if (site && canonical) {
      canonical.href = site + (project ? path : '/')
      meta('url')?.setAttribute('content', canonical.href)
    }
    let robots = document.querySelector<HTMLMetaElement>('meta[name=robots]')
    if (missing) {
      robots ??= document.createElement('meta')
      robots.name = 'robots'
      robots.content = 'noindex'
      document.head.append(robots)
    } else robots?.remove()
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return (
    <motion.div
      key={pathname}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/projects/:slug" element={<Case />} />
        <Route
          path="*"
          element={
            <main>
              <h1>Page not found</h1>
              <Link to="/">Return home</Link>
            </main>
          }
        />
      </Routes>
    </motion.div>
  )
}
createRoot(document.getElementById('root')!).render(
  <Boundary>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Suspense fallback={<main>Loading…</main>}>
          <App />
        </Suspense>
      </BrowserRouter>
    </MotionConfig>
  </Boundary>,
)
