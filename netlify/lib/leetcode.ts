import {
  defaultUsername as profileName,
  freshnessMs,
  refreshCooldownMs,
} from '../../src/leetcode.ts'
const validCount = (n: unknown): n is number =>
  typeof n === 'number' && Number.isSafeInteger(n) && n >= 0
function validYear(year: number) {
  const current = new Date().getUTCFullYear()
  return (
    year === 0 || (Number.isInteger(year) && year >= 2015 && year <= current)
  )
}
type Row = { difficulty: string; count?: number; submissions?: number }
type SourceCalendar = {
  submissionCalendar: string
  activeYears?: number[]
  totalActiveDays: number
}
type Profile = {
  submitStatsGlobal: { acSubmissionNum: Row[]; totalSubmissionNum: Row[] }
  selected: SourceCalendar
  previous?: SourceCalendar
}
async function fetchProfile(username: string, year: number) {
  if (!/^[\w-]{1,40}$/.test(username) || !validYear(year))
    throw Error('Invalid profile or year')
  const selected = year || new Date().getUTCFullYear()
  const query = `query Portfolio($username:String!,$year:Int!${year ? '' : ',$previous:Int!'}){
 matchedUser(username:$username){
 submitStatsGlobal{ acSubmissionNum{difficulty count} totalSubmissionNum{difficulty submissions} }
 selected:userCalendar(year:$year){submissionCalendar totalActiveDays activeYears}
 ${year ? '' : 'previous:userCalendar(year:$previous){submissionCalendar totalActiveDays}'}
 }}`
  const response = await fetch('https://leetcode.com/graphql/', {
    method: 'POST',
    cache: 'no-store',
    redirect: 'error',
    credentials: 'omit',
    signal: AbortSignal.timeout(8500),
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'Cache-Control': 'no-cache',
      Referer: 'https://leetcode.com/u/' + username + '/',
    },
    body: JSON.stringify({
      query,
      variables: {
        username,
        year: selected,
        ...(year ? {} : { previous: selected - 1 }),
      },
    }),
  })
  if (!response.ok) throw Error('LeetCode HTTP ' + response.status)
  const json = await response.json()
  const updated = new Date(Date.now()).toISOString()
  if (!year && selected !== Number(updated.slice(0, 4)))
    throw Error('Year changed during synchronization')
  const user: Profile = json.data?.matchedUser
  if (!user || json.errors?.length) throw Error('Incomplete profile response')
  const solved = Object.fromEntries(
    ['All', 'Easy', 'Medium', 'Hard'].map((k) => {
      const n = user.submitStatsGlobal.acSubmissionNum.find(
        (r) => r.difficulty === k,
      )?.count
      if (!validCount(n)) throw Error('Missing solved count')
      return [k, n]
    }),
  )
  if (solved.All !== solved.Easy + solved.Medium + solved.Hard)
    throw Error('Inconsistent solved counts')
  const total = user.submitStatsGlobal.totalSubmissionNum?.find(
    (r) => r.difficulty === 'All',
  )?.submissions
  if (!validCount(total) || total < solved.All)
    throw Error('Invalid submission total')
  const calendar: Record<string, number> = {}
  function add(source: SourceCalendar, y: number) {
    const raw = JSON.parse(source.submissionCalendar)
    if (!raw || typeof raw !== 'object' || Array.isArray(raw))
      throw Error('Invalid calendar')
    let active = 0
    for (const [stamp, value] of Object.entries(raw)) {
      if (!/^\d{10}$/.test(stamp) || !validCount(value))
        throw Error('Invalid daily record')
      const date = new Date(+stamp * 1000).toISOString().slice(0, 10)
      if (
        !date.startsWith(y + '-') ||
        date > updated.slice(0, 10) ||
        Object.hasOwn(calendar, date)
      )
        throw Error('Unexpected calendar date')
      calendar[date] = value
      if (value) active++
    }
    if (active !== source.totalActiveDays)
      throw Error('Active days do not match calendar')
  }
  add(user.selected, selected)
  if (!year) {
    if (!user.previous) throw Error('Missing previous year')
    add(user.previous, selected - 1)
  }
  const years = [...new Set([...(user.selected.activeYears || []), selected])]
    .filter((y) => y && validYear(y))
    .sort((a, b) => b - a)
  return {
    username,
    year,
    updated,
    calendar,
    solved,
    years,
    submissions: total,
  }
}
type Payload = Awaited<ReturnType<typeof fetchProfile>>
const cache = new Map<number, Payload>(),
  pending = new Map<number, Promise<Payload>>(),
  retryAt = new Map<number, number>()
let nextManual = 0

// Vite and Netlify use this same bounded cache. Never extend its life at the edge.
function reply(body: unknown, status = 200, retrySeconds?: number) {
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'Netlify-CDN-Cache-Control': 'no-store',
  })
  if (retrySeconds) headers.set('Retry-After', String(retrySeconds))
  return Response.json(body, { status, headers })
}

export async function serveActivity(url: URL) {
  const params = url.searchParams
  const raw = params.get('year') ?? '0'
  const year = Number(raw)
  const manual = params.get('refresh') === '1'
  if (
    ['year', 'username', 'refresh'].some((key) => params.getAll(key).length > 1) ||
    (params.has('username') && params.get('username') !== profileName) ||
    (params.has('refresh') && !manual) ||
    !/^(0|[0-9]{4})$/.test(raw) || !validYear(year)
  ) return reply({}, 400)

  const now = Date.now()
  const previous = cache.get(year)
  let request = pending.get(year)
  if (!request) {
    if (previous && !manual) {
      const age = now - Date.parse(previous.updated)
      if (age >= 0 && age < freshnessMs) return reply(previous)
    }
    if (manual && now < nextManual)
      return reply({ error: 'Refresh rate limited' }, 429, Math.ceil((nextManual - now) / 1000))
    if (manual) nextManual = now + refreshCooldownMs
    if (now >= (retryAt.get(year) || 0)) {
      request = fetchProfile(profileName, year)
        .then((data) => {
          // Lifetime totals belong to the account, even on historical year views.
          for (const [key, saved] of cache) {
            if (saved.submissions !== data.submissions || saved.solved.All !== data.solved.All)
              cache.delete(key)
          }
          cache.set(year, data)
          return data
        })
        .catch((error) => {
          retryAt.set(year, Date.now() + 15000)
          throw error
        })
        .finally(() => pending.delete(year))
      pending.set(year, request)
    }
  }
  if (request) {
    try {
      return reply(await request)
    } catch {
      // Keep the last successful timestamp on failure.
    }
  }
  return previous
    ? reply({ ...previous, stale: true })
    : reply({ error: 'Activity unavailable' }, 503, 15)
}
