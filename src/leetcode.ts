export const defaultUsername = 'aathi_sathguru_'
export const profileUrl =
  'https://leetcode.com/u/' + encodeURIComponent(defaultUsername) + '/'
export const freshnessMs = 5 * 60 * 1000
export const refreshCooldownMs = 30 * 1000
export const hour = 3600000
const day = 24 * hour
export const iso = (time: number) => new Date(time).toISOString().slice(0, 10)
export const colors = [
  '#162331',
  '#164E63',
  '#0891B2',
  '#0D9488',
  '#10B981',
  '#6EE7B7',
]
export type Stats = {
  username: string
  year: number
  updated: string
  stale?: boolean
  solved: Record<'All' | 'Easy' | 'Medium' | 'Hard', number>
  submissions?: number
  calendar: Record<string, number>
  years: number[]
}
function period(year: number, updated: string) {
  const date = new Date(updated),
    y = date.getUTCFullYear()
  const end = Date.parse(iso(date.getTime()))
  const start = year
    ? Date.UTC(year, 0)
    : Date.UTC(
        y - 1,
        date.getUTCMonth(),
        date.getUTCDate() +
          (date.getUTCMonth() === 1 && date.getUTCDate() === 29 ? 0 : 1),
      )
  const last = year ? Math.min(end, Date.UTC(year, 11, 31)) : end
  return Array.from(
    { length: (last - start) / day + 1 },
    (_, i) => new Date(start + i * day),
  )
}
export function summary(stats: Stats) {
  const days = period(stats.year, stats.updated)
  let active = 0,
    run = 0,
    max = 0,
    submissions = 0
  const counts = days.map((d) => stats.calendar[iso(d.getTime())] || 0)
  for (const n of counts) {
    submissions += n
    if (n) {
      active++
      run++
      max = Math.max(max, run)
    } else run = 0
  }
  let i = counts.length - 1
  if (!counts[i]) i--
  const end = i
  while (i >= 0 && counts[i]) i--
  const current =
    i >= 0 &&
    !stats.stale &&
    iso(Date.now()) === stats.updated.slice(0, 10) &&
    days.at(-1)?.getTime() === Date.parse(iso(Date.now()))
      ? end - i
      : undefined
  return { days, counts, active, max, current, submissions }
}
function count(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}
export function valid(value: unknown, year: number): value is Stats {
  if (!value || typeof value !== 'object') return false
  const s = value as Partial<Stats>
  const current = new Date().getUTCFullYear()
  return (
    s.username === defaultUsername &&
    s.year === year &&
    typeof s.updated === 'string' &&
    Number.isFinite(Date.parse(s.updated)) &&
    Date.parse(s.updated) <= Date.now() + freshnessMs &&
    new Date(s.updated).toISOString() === s.updated &&
    (s.stale === undefined || typeof s.stale === 'boolean') &&
    (!year || new Date(s.updated).getUTCFullYear() >= year) &&
    Array.isArray(s.years) &&
    s.years.every((y) => Number.isInteger(y) && y >= 2015 && y <= current) &&
    !!s.calendar &&
    typeof s.calendar === 'object' &&
    !Array.isArray(s.calendar) &&
    Object.entries(s.calendar).every(([date, n]) =>
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      Number.isFinite(Date.parse(date)) && iso(Date.parse(date)) === date &&
      date <= s.updated!.slice(0, 10) && count(n),
    ) &&
    count(s.submissions) &&
    count(s.solved?.All) &&
    s.submissions >= s.solved.All &&
    count(s.solved.Easy) &&
    count(s.solved.Medium) &&
    count(s.solved.Hard) &&
    s.solved.All === s.solved.Easy + s.solved.Medium + s.solved.Hard
  )
}
