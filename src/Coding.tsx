import { useEffect, useRef, useState } from 'react'
import { ExternalLink, RefreshCw } from 'lucide-react'

import { External } from './ui'
import { socialLinks } from './data'
import {
  defaultUsername as username,
  profileUrl,
  colors,
  freshnessMs,
  refreshCooldownMs,
  summary,
  iso,
  valid,
  type Stats,
} from './leetcode'
import './coding.css'

function cached(key: string, year: number) {
  try {
    const data = JSON.parse(localStorage.getItem(key) || 'null')
    if (valid(data, year)) return { ...data, stale: true }
  } catch {
    /* Storage may be unavailable in private browsing. */
  }
}
const ist = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'medium',
})

async function load(year: number, signal: AbortSignal, manual: boolean) {
  // Version the URL to avoid previously cached public responses after deployment.
  const query = new URLSearchParams({ year: String(year), v: '3' })
  if (manual) query.set('refresh', '1')
  const response = await fetch('/api/leetcode?' + query, {
    cache: 'no-store',
    signal: AbortSignal.any([signal, AbortSignal.timeout(12000)]),
  })
  if (response.status === 429) throw Error('rate-limited')
  if (!response.ok) throw Error()
  const data = await response.json()
  if (!valid(data, year)) throw Error()
  if (Date.now() - Date.parse(data.updated) >= freshnessMs) data.stale = true
  return data
}
function Dashboard({ stats }: { stats: Stats }) {
  const { days, counts, max, active, current, submissions } = summary(stats)
  const tip = useRef<HTMLSpanElement>(null)
  function hover(label: string) {
    if (tip.current) tip.current.textContent = label
  }
  const scroll = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const focused = scroll.current?.querySelector<HTMLButtonElement>('button:focus')
    hover(focused?.title || 'Daily submissions \u00b7 UTC')
  }, [stats.updated])
  useEffect(() => {
    const el = scroll.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [stats.year])
  const offset = days[0].getUTCDay(),
    columns = Math.ceil((days.length + offset) / 7)
  const numbers = [
    ['Solved', stats.solved.All],
    ['Easy', stats.solved.Easy],
    ['Medium', stats.solved.Medium],
    ['Hard', stats.solved.Hard],
    ['Total submissions', stats.submissions],
  ]
  let lastMonth = -4
  return (
    <>
      <dl className="lc-totals">
        {numbers.map(([title, n]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{n?.toLocaleString() ?? '—'}</dd>
          </div>
        ))}
      </dl>
      <div className="lc-summary">
        <span>
          <b>{submissions.toLocaleString()}</b> submissions in{' '}
          {stats.year || 'the past 12 months'}
        </span>
        <span>
          <strong>{active}</strong> active days
        </span>
        {current != null && (
          <span>
            <em>{current}d</em> current streak
          </span>
        )}
        <span>
          <em>{max}d</em> longest streak
        </span>
      </div>
      <div className="lc-scroll" ref={scroll}>
        <div
          className="calendar"
          role="group"
          aria-label="Daily submissions. Use up and down arrows for days, left and right for weeks."
          onKeyDown={(event) => {
            const steps: Record<string, number> = {
              ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1,
            }
            const step = steps[event.key]
            if (!step || !(event.target instanceof HTMLButtonElement)) return
            event.preventDefault()
            const buttons = event.currentTarget.querySelectorAll('button')
            const next = Number(event.target.dataset.index) + step
            buttons[Math.max(0, Math.min(next, buttons.length - 1))]?.focus()
          }}
          style={{
            minWidth: Math.min(735, 30 + 13 * columns),
            maxWidth: 32 + 23 * columns,
            gridTemplateColumns:
              '27px repeat(' + columns + ', minmax(10px,1fr))',
          }}
        >
          {['Mon', 'Wed', 'Fri'].map((d, i) => (
            <span key={d} style={{ gridColumn: 1, gridRow: i * 2 + 3 }}>
              {d}
            </span>
          ))}
          {days.map((d, i) => {
            const col = 2 + Math.floor((i + offset) / 7),
              n = counts[i]
            const label =
              iso(d.getTime()) +
              ' · ' +
              n +
              ' submission' +
              (n === 1 ? '' : 's')
            const month =
              (i === 0 || d.getUTCDate() === 1) &&
              col - lastMonth >= 3 &&
              col <= columns
            if (month) lastMonth = col
            return (
              <div className="contents" key={d.getTime()}>
                {month && (
                  <span style={{ gridColumn: col, gridRow: 1 }}>
                    {d.toUTCString().slice(8, 11)}
                  </span>
                )}
                <button
                  type="button"
                  title={label}
                  data-index={i}
                  tabIndex={i === days.length - 1 ? 0 : -1}
                  aria-label={label}
                  onMouseEnter={() => hover(label)}
                  onFocus={(event) => {
                    const previous = scroll.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')
                    if (previous) previous.tabIndex = -1
                    event.currentTarget.tabIndex = 0
                    hover(label)
                  }}
                  onClick={() => hover(label)}
                  style={{
                    gridColumn: col,
                    gridRow: d.getUTCDay() + 2,
                    background:
                      colors[[1, 2, 4, 7, 10].filter((x) => n >= x).length],
                  }}
                />
              </div>
            )
          })}
        </div>
      </div>
      <div className="lc-legend">
        <span ref={tip}>Daily submissions · UTC</span>
        <div>
          Less{' '}
          {colors.map((background, i) => (
            <i
              key={background}
              style={{ background }}
              title={['0', '1', '2–3', '4–6', '7–9', '10+'][i] + ' submissions'}
            />
          ))}{' '}
          More
        </div>
      </div>
    </>
  )
}
export default function Coding() {
  const [year, choose] = useState(0),
    [stats, set] = useState<Stats | null>(),
    [busy, setBusy] = useState(false),
    [notice, announce] = useState('')
  const [years, options] = useState<number[]>([])
  const synchronize = useRef<(manual: boolean) => void>(() => {})
  const nextManual = useRef(0)
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const key = 'leetcode:v3:' + username + ':' + year
    let snapshot: Stats | undefined = cached(key, year)
    let timer: number | undefined
    let due = 0
    let running = false
    set(snapshot)
    setBusy(false)
    announce('')
    if (snapshot) {
      const savedYears = snapshot.years
      options((old) => [...new Set([...old, ...savedYears])].sort((a, b) => b - a))
    }

    function schedule() {
      window.clearTimeout(timer)
      if (signal.aborted || running || document.visibilityState !== 'visible') return
      const remaining = due - Date.now()
      if (remaining > 0) timer = window.setTimeout(schedule, remaining)
      else void refresh(false)
    }

    async function refresh(manual: boolean) {
      if (running || signal.aborted) return
      if (manual && Date.now() < nextManual.current) {
        announce('Please wait before refreshing again.')
        return
      }
      if (manual) nextManual.current = Date.now() + refreshCooldownMs
      running = true
      window.clearTimeout(timer)
      setBusy(true)
      if (snapshot && Date.now() - Date.parse(snapshot.updated) >= freshnessMs)
        set({ ...snapshot, stale: true })
      announce('')
      try {
        const data = await load(year, signal, manual)
        if (signal.aborted) return
        if (snapshot && Date.parse(data.updated) < Date.parse(snapshot.updated))
          throw Error('Older snapshot')
        snapshot = data
        set(data)
        options((old) =>
          [...new Set([...old, ...data.years])].sort((a, b) => b - a),
        )
        due = Date.now() + (data.stale ? 30000 : freshnessMs)
        if (!data.stale) {
          due = Math.min(due, Date.parse(data.updated) + freshnessMs)
          try {
            localStorage.setItem(key, JSON.stringify(data))
          } catch {
            // Private browsing can disable storage.
          }
          if (manual) announce('Activity refreshed.')
        }
      } catch (error) {
        if (signal.aborted) return
        if (error instanceof Error && error.message === 'rate-limited') {
          announce('Please wait before refreshing again.')
          due = Math.max(due, Date.now() + 1000)
        } else {
          set(snapshot ? { ...snapshot, stale: true } : null)
          due = Date.now() + 30000
        }
      } finally {
        running = false
        if (!signal.aborted) {
          setBusy(false)
          schedule()
        }
      }
    }

    synchronize.current = refresh
    document.addEventListener('visibilitychange', schedule, { signal })
    window.addEventListener('focus', schedule, { signal })
    window.addEventListener('pageshow', schedule, { signal })
    schedule()
    return () => {
      controller.abort()
      window.clearTimeout(timer)
    }
  }, [year])
  const again = (
    <button type="button" disabled={busy} onClick={() => synchronize.current(false)}>
      <RefreshCw /> Retry
    </button>
  )
  return (
    <div className="glass coding">
      <div className="row justify-between">
        <h3>
          LeetCode
          <button
            className="lc-refresh"
            type="button"
            title="Refresh LeetCode activity"
            aria-label="Refresh LeetCode activity"
            aria-busy={busy}
            disabled={busy}
            onClick={() => synchronize.current(true)}
          >
            <RefreshCw className={busy ? 'animate-spin' : undefined} />
          </button>
          <span>@{username}</span>
        </h3>
        {!!years.length && (
          <select
            aria-label="Activity year"
            value={year}
            onChange={(e) => choose(Number(e.target.value))}
          >
            <option value={0}>Past 12 months</option>
            {years.map((y) => (
              <option key={y}>{y}</option>
            ))}
          </select>
        )}
      </div>
      <div className="lc-notice" role="status">{notice}</div>
      {stats === undefined ? (
        <div className="lc-loading animate-pulse" role="status">
          <span className="sr-only">Loading LeetCode activity</span>
          <i />
          <i />
        </div>
      ) : stats ? (
        <Dashboard key={year} stats={stats} />
      ) : (
        <div role="status" className="row my-5">
          Couldn’t load LeetCode activity. {again}
        </div>
      )}
      <div className="lc-footer">
        <External url={profileUrl}>
          View LeetCode Profile <ExternalLink />
        </External>
        <External url={socialLinks.gfg}>
          View GeeksforGeeks Profile <ExternalLink />
        </External>
        {stats && (
          <span>
            {stats.stale && <>Cached data {again} · </>}Last synced{' '}
            <time dateTime={stats.updated}>
              {ist.format(new Date(stats.updated))} IST
            </time>
          </span>
        )}
      </div>
    </div>
  )
}
