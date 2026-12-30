import { useEffect, useState, type ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import {
  Check,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Download,
  Menu,
  X,
  Github,
  Linkedin,
  Mail,
  Code2,
  Database,
  Layers,
  Terminal,
  GraduationCap,
  School,
  Braces,
  AudioLines,
  Boxes,
  Sprout,
  Users,
  Activity,
  Workflow,
  Cloud,
} from 'lucide-react'
import {
  nav,
  categories,
  profile,
  projects,
  skills,
  credentials,
  sections,
  education,
  experiences,
  socialLinks,
  type Project as ProjectData,
  type Skill,
} from './data'
import { profileUrl } from './leetcode'
import { External, Tags, Viewer, Links } from './ui'
import { paths } from './icons'
import { skillPaths } from './skillPaths'
import Credential from './Credential'
import Coding from './Coding'
import Contact from './Contact'
function Section({
  index,
  label,
  title,
  subtitle,
  children,
}: {
  index: number
  label: string
  title: string
  subtitle?: string
  children: ReactNode
}) {
  return (
    <motion.section
      id={nav[index].toLowerCase()}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px 70px' }}
      transition={{ duration: 0.4 }}
    >
      <small>{label}</small>
      <h2>{title}</h2>
      {subtitle && <p className="subtitle">{subtitle}</p>}
      {children}
    </motion.section>
  )
}
function Project({ project, i }: { project: ProjectData; i: number }) {
  const Icon =
    (
      {
        aimds: Activity,
        echocalc: AudioLines,
        'phoenix-ai': Sprout,
        stockmaster: Boxes,
      } as Record<string, typeof Activity>
    )[project.slug] || Workflow
  return (
    <motion.article
      className="glass card"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (i % 3) * 0.06 }}
    >
      <div className="cover">
        {project.cover ? (
          <img loading="lazy" src={project.cover} alt={project.title} />
        ) : (
          <Icon aria-hidden="true" />
        )}
      </div>
      <div className="body">
        <small>
          {project.category} {project.status && ' · ' + project.status}
        </small>
        <h3>{project.title}</h3>
        <p>{project.cardSummary}</p>
        <Tags value={project.stack ?? project.cardStack} />
        <div className="row project-actions">
          <Link to={'/projects/' + project.slug}>
            View Case Study <ArrowRight />
          </Link>
          <Links project={project} />
        </div>
      </div>
    </motion.article>
  )
}
const skillIcons: Record<string, string> = {
  'Java (Basic)': 'java',
  'React.js': 'react',
  'MySQL Server': 'mysql',
  'Google Cloud Console': 'googlecloud',
}
function Logo({ s }: { s: Skill }) {
  const id = skillIcons[s.title] || s.title.toLowerCase().replaceAll(' ', '')
  const path = skillPaths[id] || paths[id]
  if (s.icon) return <img width="24" height="24" alt="" src={s.icon} />
  if (s.title === 'SQL') return <Database />
  if (!path) return <Braces />
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      fillRule={id === 'googleaistudio' ? 'evenodd' : 'nonzero'}
    >
      <path d={path} />
    </svg>
  )
}
export default function Home() {
  const [open, toggle] = useState(false),
    [active, set] = useState('Home')
  useEffect(() => {
    const scroll = () =>
      set(
        window.innerHeight + scrollY >=
          document.documentElement.scrollHeight - 2
          ? 'Contact'
          : [...nav]
              .reverse()
              .find(
                (n) =>
                  (document
                    .getElementById(n.toLowerCase())
                    ?.getBoundingClientRect().top ?? Infinity) < 160,
              ) || 'Home',
      )
    scroll()
    window.addEventListener('scroll', scroll)
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  const links = (header = false) =>
    nav.map((n) => (
      <a
        key={n}
        href={'#' + n.toLowerCase()}
        onClick={() => toggle(false)}
        aria-current={n === active ? 'location' : undefined}
      >
        {n}
        {header && active === n && <motion.i layoutId="underline" />}
      </a>
    ))
  const social = (
    <div className="row social">
      <External url={socialLinks.github}>
        <Github />
        <span className="sr-only">GitHub</span>
      </External>
      <External url={socialLinks.linkedin}>
        <Linkedin />
        <span className="sr-only">LinkedIn</span>
      </External>
      <External url={profileUrl}>
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={paths.leetcode} />
        </svg>
        <span className="sr-only">LeetCode</span>
      </External>
      <a href={'mailto:' + profile.email} aria-label="Email">
        <Mail />
      </a>
    </div>
  )
  const resumeUrl: string =
    import.meta.env.RESUME_URL || '/Resume/Aathi_Sathguru_Professional_Resume.pdf'
  const resume = import.meta.env.RESUME_AVAILABLE && (
    <a
      className="btn primary"
      href={resumeUrl}
      download={resumeUrl.split('/').pop()}
      aria-label="Download Resume (PDF)"
      onClick={() => toggle(false)}
    >
      <Download aria-hidden="true" />
      <span><span className="download-label">Download </span>Resume</span>
    </a>
  )
  const brand = (
    <a className="brand" href="#home" onClick={() => toggle(false)}>
      AS
    </a>
  )
  return (
    <>
      <header
        onKeyDown={(e) => {
          if (e.key === 'Escape' && open) {
            toggle(false)
            e.currentTarget.querySelector<HTMLButtonElement>('.mobile')?.focus()
          }
        }}
      >
        {brand}
        <nav>{links(true)}</nav>
        <div className="nav-actions">
          {resume}
          <a className="btn" href="#contact">
            <Mail /> Get in touch
          </a>
        </div>
        <button
          className="mobile"
          aria-expanded={open}
          aria-label="Navigation"
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              className="drawer"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {links()}
              {resume}
            </motion.div>
          )}
        </AnimatePresence>
      </header>
      <main>
        <section id="home">
          <motion.div
            className="copy"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <small>HELLO, I'M</small>
            <h1>{profile.title}</h1>
            <h2>{profile.designation}</h2>
            <p className="tagline">{profile.tagline}</p>
            <p>{profile.intro}</p>
            <div className="row actions">
              <a className="btn primary" href="#projects">
                View My Projects <ArrowRight />
              </a>
              <a className="btn" href="#about">
                About Me <ArrowDown />
              </a>
            </div>
            {social}
          </motion.div>
          <motion.div
            className="visual"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="glass portrait">
              <img
                alt={profile.title}
                width={1122}
                height={1402}
                src={profile.photo}
                fetchPriority="high"
              />
            </div>
          </motion.div>
          <a className="scroll" href="#about">
            <ArrowDown /> Scroll to explore
          </a>
        </section>
        <Section index={1} label="GET TO KNOW ME" title="About Me">
          <div className="two">
            <div>
              {profile.summary.split('\n\n').map((t, i) => (
                <p key={i}>
                  {t
                    .split(
                      /(software development|artificial intelligence|frontend development|backend integration|database management|problem-solving skills)/gi,
                    )
                    .map((v, j) => (j % 2 ? <em key={j}>{v}</em> : v))}
                </p>
              ))}
            </div>
            <dl className="glass">
              <div>
                <dt>Current education</dt>
                <dd>B.E. — {education[0].department}</dd>
                <dd>{education[0].institution}</dd>
              </div>
              <div>
                <dt>Career focus</dt>
                <dd>{profile.focus}</dd>
              </div>
              <div>
                <dt>Technical interests</dt>
                <dd>{profile.interests}</dd>
              </div>
              <div>
                <dt>Core strengths</dt>
                <dd>
                  <ul className="strengths">
                    {profile.strengths.map((strength) => (
                      <li key={strength}>
                        <Check size={16} aria-hidden="true" />
                        {strength}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            </dl>
          </div>
        </Section>
        <Section
          index={2}
          label="SELECTED WORK"
          title="Featured Projects"
          subtitle={sections.projectIntro}
        >
          <div className="grid3">
            {projects.map((project, i) => (
              <Project project={project} key={project.slug} i={i} />
            ))}
          </div>
        </Section>
        <Section
          index={3}
          label="MY TECHNICAL TOOLKIT"
          title="Technical Skills"
          subtitle={sections.skillIntro}
        >
          <div className="skill-grid">
            {categories.map((c, i) => {
              const Icon = [Terminal, Layers, Database, Code2, Cloud][i],
                group = skills.filter((s) => s.category === c)
              return group.length ? (
                <article key={c} className="glass">
                  <h3>
                    <Icon /> {c}
                  </h3>
                  <div className="skill-list">
                    {group.map((s) => (
                      <span className="skill" key={s.title}>
                        <Logo s={s} />
                        {s.title}
                      </span>
                    ))}
                  </div>
                </article>
              ) : null
            })}
          </div>
        </Section>
        <Section
          index={4}
          label="CONTINUOUS LEARNING"
          title="Certifications & Credentials"
          subtitle={sections.certIntro}
        >
          <div className="grid3 credentials">
            {credentials.map((entry) => (
              <Credential key={entry.title} entry={entry} />
            ))}
          </div>
        </Section>
        <Section
          index={5}
          label="CONSISTENCY. LOGIC. GROWTH."
          title="Problem Solving & Coding Activity"
          subtitle={sections.codingIntro}
        >
          <Coding />
        </Section>
        <Section index={6} label="ACADEMIC BACKGROUND" title="Education">
          <div className="timeline">
            {education.map((entry) => {
              const Icon = entry.degree ? GraduationCap : School
              return (
                <article key={entry.level} className="glass">
                  <Icon aria-hidden="true" />
                  <div>
                    <small>{entry.level}</small>
                    <h3>{entry.institution}</h3>
                    <p>{entry.location}</p>
                    {entry.degree && <p>{entry.degree} · {entry.department}</p>}
                    {entry.status && <p>{entry.status}</p>}
                  </div>
                  <div className="academic-results">
                    <span>{entry.year}</span>
                    <strong>{entry.score}</strong>
                  </div>
                </article>
              )
            })}
          </div>
        </Section>
        <Section
          index={7}
          label="TECHNICAL EVENTS"
          title="Experience & Leadership"
        >
          <div className="events">
            {experiences.map((event, index) => {
              const Icon = { plant: Sprout, team: Users, database: Database }[event.icon]
              return (
                <div className="event-row" key={event.title}>
                  <motion.article
                    className="glass"
                    initial={{ opacity: 0, x: index % 2 ? 16 : -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, ease: 'easeOut' }}
                  >
                    <small>
                      <Icon aria-hidden="true" /> {event.category}
                    </small>
                    <h3>{event.title}</h3>
                    <strong>{event.role}</strong>
                    {event.project && <div>{event.project}</div>}
                    <p>{event.description}</p>
                    <Tags value={event.contributions} />
                    {event.attachment && (
                      <Viewer
                        url={event.attachment}
                        title={event.title}
                        label="View attachment"
                      />
                    )}
                  </motion.article>
                </div>
              )
            })}
          </div>
        </Section>
        <Section
          index={8}
          label="GET IN TOUCH"
          title="Let's Build Something Meaningful."
        >
          <div className="contact">
            <div>
              <p>{profile.contact}</p>
              {social}
            </div>
            <Contact />
          </div>
        </Section>
      </main>
      <footer>
        <div className="row footer-profile">
          {brand}
          <div>
            <h3>{profile.title}</h3>
            {profile.designation}
          </div>
          {social}
        </div>
        <div className="row justify-between">
          <span>{sections.statement}</span>
          <a href="#home">
            Back to top <ArrowUp />
          </a>
        </div>
        <p>
          © {new Date().getFullYear()} {profile.title}. All rights reserved.
        </p>
      </footer>
    </>
  )
}
