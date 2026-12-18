// Test the preview proxy and browser together. Fixtures exist only in this process.
import { preview, createServer } from 'vite'
import handle, { config } from './netlify/functions/leetcode.ts'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { freshnessMs, summary } from './src/leetcode.ts'
const live = process.argv.includes('--live')
const endpoint = 'https://leetcode.com/graphql/'
const user = 'aathi_sathguru_'
const year = new Date().getUTCFullYear()
const today = new Date().toISOString().slice(0, 10)
const native = globalThis.fetch
const raw = {}
const fixtureTotal = 60
let requests = 0
function fixture(y) {
  const map = {}
  for (const [i, n] of [1, 2, 4, 7, 10].entries()) {
    const ts = Date.parse(today) / 1000 - 86400 * i
    if (new Date(ts * 1000).getUTCFullYear() === y) map[ts] = n
  }
  if (y < year) map[Date.UTC(y, 0, 1) / 1000] = 1
  return {
    submissionCalendar: JSON.stringify(map),
    totalActiveDays: Object.keys(map).length,
    activeYears: [year, year - 1],
  }
}
if (live) {
  const response = await handle(
    new Request('http://localhost' + config.path + '?year=0&refresh=1'),
  )
  const result = await native(endpoint, {
    method: 'POST',
    cache: 'no-store',
    redirect: 'error',
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
    body: JSON.stringify({
      query:
        'query Verify($name:String!,$a:Int!,$b:Int!){matchedUser(username:$name){submitStatsGlobal{acSubmissionNum{difficulty count} totalSubmissionNum{difficulty submissions}} a:userCalendar(year:$a){submissionCalendar} b:userCalendar(year:$b){submissionCalendar}}}',
      variables: { name: user, a: year, b: year - 1 },
    }),
    signal: AbortSignal.timeout(10000),
  }).catch((error) => {
    throw Error('Portfolio handler HTTP ' + response.status +
      ', direct LeetCode request failed: ' + (error.cause?.code || error.name))
  })
  console.log('Portfolio HTTP', response.status, 'Direct LeetCode HTTP', result.status)
  assert.equal(result.status, 200)
  const { a, b, submitStatsGlobal } = (await result.json()).data.matchedUser
  assert.equal(response.status, 200)
  const activity = await response.json()
  assert.equal(activity.username, user)
  assert(!activity.stale)
  const solved = Object.fromEntries(submitStatsGlobal.acSubmissionNum.map(r => [r.difficulty, r.count]))
  const submissions = submitStatsGlobal.totalSubmissionNum.find(r => r.difficulty === 'All').submissions
  console.log('Direct LeetCode', solved, submissions, 'Portfolio', activity.solved, activity.submissions)
  assert.deepEqual(activity.solved, solved)
  assert.equal(activity.submissions, submissions)
  const sourceDays = {
    ...JSON.parse(a.submissionCalendar),
    ...JSON.parse(b.submissionCalendar),
  }
  const calendar = Object.fromEntries(
    Object.entries(sourceDays).map(([stamp, count]) => [
      new Date(Number(stamp) * 1000).toISOString().slice(0, 10),
      count,
    ]),
  )
  assert.deepEqual(activity.calendar, calendar)
  console.log('Matched active days over past 12 months:', summary(activity).active)
  Object.assign(raw, sourceDays)
} else {
  Object.assign(
    raw,
    JSON.parse(fixture(year).submissionCalendar),
    JSON.parse(fixture(year - 1).submissionCalendar),
  )
  globalThis.fetch = async (url, options) => {
    if (String(url) !== endpoint) return native(url, options)
    requests++

    const { variables: v } = JSON.parse(options.body)
    assert.equal(v.username, user)
    assert.equal(options.cache, 'no-store')
    assert.equal(options.redirect, 'error')
    return Response.json({
      data: {
        matchedUser: {
          selected: fixture(v.year),
          previous: fixture(v.previous),
          submitStatsGlobal: {
            acSubmissionNum: ['All', 'Easy', 'Medium', 'Hard'].map(
              (difficulty, i) => ({ difficulty, count: i ? 1 : 3 }),
            ),
            totalSubmissionNum: [{ difficulty: 'All', submissions: fixtureTotal }],
          },
        },
      },
    })
  }
}
const server = await preview({
  preview: { host: '127.0.0.1', port: 4194, strictPort: true },
})
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'msedge',
})
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(13000)
  await page.route('https://**/*', (r) => r.abort())
  await page.goto('http://127.0.0.1:4194/')
  const card = page.locator('.coding')
  await card.scrollIntoViewIfNeeded()
  const cells = card.locator('.calendar button')
  await cells.first().waitFor()
  const labels = await cells.evaluateAll((nodes) => nodes.map((b) => b.title))
  assert(labels.length >= 365 && labels.length <= 366)
  assert.equal(labels.at(-1).slice(0, 10), today)
  for (const [i, label] of labels.entries()) {
    const date = label.slice(0, 10)
    assert.equal(
      Date.parse(date),
      Date.parse(today) - (labels.length - i - 1) * 86400000,
    )
    assert.equal(
      Number(label.split(' ')[2]),
      raw[Date.parse(date) / 1000] || 0,
      date,
    )
  }
  assert.equal(
    await card.locator('a').first().getAttribute('href'),
    'https://leetcode.com/u/' + user + '/',
  )
  for (const width of [1440, 1024, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
    assert.equal(
      await card
        .locator('.lc-scroll')
        .evaluate((e) => e.scrollWidth > e.clientWidth),
      width < 800,
    )
  }
  if (!live) {
    assert.equal(await card.locator('dd').last().textContent(), String(fixtureTotal))
    await page.reload()
    await cells.first().waitFor()
    assert.equal(requests, 1)
    assert.equal(await cells.last().getAttribute('tabindex'), '0')
    await cells.last().focus()
    await page.keyboard.press('ArrowUp')
    assert.equal(await page.locator('.calendar button:focus').getAttribute('title'), labels.at(-2))
    assert.equal(await card.locator('.lc-legend span').textContent(), labels.at(-2))
    await page.keyboard.press('Tab')
    assert.equal(await page.locator('.calendar button:focus').count(), 0)
    await card.getByLabel('Activity year').selectOption(String(year - 1))
    await page.waitForFunction(() =>
      document
        .querySelector('.calendar button')
        ?.title.startsWith(String(new Date().getUTCFullYear() - 1) + '-01-01'),
    )
    await page.route('**/api/leetcode*', (r) =>
      r.fulfill({ status: 503, json: {} }),
    )
    await page.reload()
    await card.getByText(/Cached data/).waitFor()
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await card.getByText('Retry').click()
    await card.getByText('Retry').waitFor()
    await page.unroute('**/api/leetcode*')
    await card.getByText('Retry').click()
    await cells.first().waitFor()
  }
  if (!live) {
    const base = 'http://localhost' + config.path
    assert.equal(config.path, '/api/leetcode')
    assert.equal(
      (await handle(new Request(base, { method: 'POST' }))).status,
      405,
    )
    assert.equal(
      (await handle(new Request(base + '?year=invalid'))).status,
      400,
    )
    for (const query of ['?username=another', '?year=0&year=0', '?year=' + (year + 1)]) {
      assert.equal((await handle(new Request(base + query))).status, 400)
    }
    const netlifyResponse = await handle(new Request(base))
    assert.equal(netlifyResponse.status, 200)
    const expected = await netlifyResponse.json()
    assert.equal(expected.username, user)
    assert.equal(expected.calendar[today], raw[Date.parse(today) / 1000])
    const before = requests
    assert.equal((await handle(new Request(base))).status, 200)
    assert.equal(requests, before)
    assert.equal(netlifyResponse.headers.get('cache-control'), 'no-store')
    assert.equal(freshnessMs, 300000)
    const now = Date.now
    try {
      const start = Date.parse(expected.updated)
      Date.now = () => start + freshnessMs - 1
      assert.equal((await handle(new Request(base))).status, 200)
      assert.equal(requests, before)
      Date.now = () => start + freshnessMs
      const expired = await Promise.all([handle(new Request(base)), handle(new Request(base))])
      assert(expired.every((response) => response.ok))
      assert.equal(requests, before + 1)
      const force = () => handle(new Request(base + '?year=0&refresh=1'))
      assert.equal((await force()).status, 200)
      assert.equal(requests, before + 2)
      assert.equal((await force()).status, 429)
      assert.equal(requests, before + 2)
    } finally {
      Date.now = now
    }
    const dev = await createServer({
      server: { host: '127.0.0.1', port: 4195, strictPort: true },
      optimizeDeps: { noDiscovery: true },
    })
    try {
      await dev.listen()
      const response = await native(dev.resolvedUrls.local[0] + 'api/leetcode')
      assert.equal(response.status, 200)
      assert.deepEqual((await response.json()).calendar, expected.calendar)
    } finally {
      await dev.close()
    }
    await checkSync(browser, server.resolvedUrls.local[0], expected)
    console.log(
      'Development proxy and Netlify handler matched (isolated fixtures).',
    )
  }
  console.log(
    labels.length,
    'daily counts matched',
    live ? 'live LeetCode' : 'isolated fixtures',
  )
} finally {
  globalThis.fetch = native
  await browser.close()
  server.httpServer.close()
}

// Isolated browser clock and intercepted responses never reach the portfolio build.
async function checkSync(browser, origin, initial) {
  const page = await browser.newPage({ reducedMotion: 'reduce', timezoneId: 'UTC' })
  const start = Date.parse(initial.updated)
  await page.clock.install({ time: start - 1000 })
  await page.clock.pauseAt(start)
  const calls = []
  let release
  const wait = new Promise(resolve => { release = resolve })
  await page.route('https://**', r => r.abort())
  await page.route('**/api/leetcode*', async route => {
    const url = new URL(route.request().url())
    calls.push(url.searchParams.get('refresh'))
    const n = calls.length
    if (n === 2) await wait
    if (n === 4) return route.fulfill({ status: 503, json: {} })
    const data = structuredClone(initial)
    data.updated = new Date(await page.evaluate(() => Date.now())).toISOString()
    if (n === 1) delete data.calendar[today]
    else {
      data.solved.All++
      data.solved.Easy++
      data.submissions++
    }
    await route.fulfill({ json: data })
  })
  await page.goto(origin)
  const card = page.locator('.coding')
  const refresh = card.getByLabel('Refresh LeetCode activity')
  const time = card.locator('time')
  await time.waitFor()
  const first = await card.locator('.lc-summary strong').innerText()
  const ist = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'medium',
  })
  assert.equal(await time.innerText(), ist.format(start) + ' IST')
  await refresh.evaluate(el => el.click())
  await card.locator('.lc-refresh[aria-busy=true] .animate-spin').waitFor({ state: 'attached' })
  assert(await refresh.isDisabled())
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  release()
  await card.getByText('Activity refreshed.').waitFor()
  assert.deepEqual(calls, [null, '1'])
  assert.deepEqual(await card.locator('dd').allTextContents(), ['4', '2', '1', '1', String(fixtureTotal + 1)])
  assert.equal(Number(await card.locator('.lc-summary strong').innerText()), Number(first) + 1)
  assert.equal(await card.locator('.calendar button').last().getAttribute('title'),
    today + ' \u00b7 1 submission')
  await refresh.evaluate(el => el.click())
  await card.getByText(/Please wait before/).waitFor()
  await page.clock.fastForward(freshnessMs - 1)
  assert.equal(calls.length, 2)
  await page.clock.fastForward(1)
  const last = new Date(start + freshnessMs).toISOString()
  await card.locator('time[datetime="' + last + '"]').waitFor()
  assert.equal(calls.length, 3)
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await page.clock.fastForward(freshnessMs)
  assert.equal(calls.length, 3)
  await page.evaluate(() => {
    delete document.visibilityState
    window.dispatchEvent(new Event('focus'))
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await card.getByText(/Cached data/).waitFor()
  await card.locator('.lc-refresh[aria-busy=false]').waitFor()
  assert.equal(await time.getAttribute('datetime'), last)
  assert.equal(calls.length, 4)
  await page.close()
  console.log('Manual refresh, cooldown, visible expiry, focus, stale timestamp and IST passed.')
}
