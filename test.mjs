import { chromium } from 'playwright'
import { preview } from 'vite'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { profile, credentials, projects, nav, skills } from './src/data.ts'

const server = await preview({
  preview: { host: '127.0.0.1', port: 4189, strictPort: true },
})
const origin = server.resolvedUrls.local[0]
const browser = await chromium.launch({
  channel: process.env.BROWSER_CHANNEL || 'msedge',
})
const errors = []
try {
  const page = await browser.newPage({
    reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'],
  })
  page.setDefaultTimeout(6500)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text())
  })
  page.on('response', (response) => {
    if (response.status() >= 400) errors.push(response.url())
  })
  await page.route('https://fonts.googleapis.com/**', (r) =>
    r.fulfill({ contentType: 'text/css', body: '' }),
  )
  // No upstream calls in smoke tests. Exercise the no-data path.
  await page.route('**/api/leetcode*', (r) => r.fulfill({ json: {} }))
  const checkWidth = async () =>
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
  const resume = 'public/Resume/Aathi_Sathguru_Professional_Resume.pdf'
  const assets = [
    profile.photo,
    '/as.svg',
    '/share.png',
    ...credentials.flatMap((c) => c.files.map((f) => f.url)),
    existsSync(resume) && '/Resume/Aathi_Sathguru_Professional_Resume.pdf',
  ].filter(Boolean)
  for (const path of assets) {
    const local = decodeURIComponent('dist' + path)
    assert(
      readdirSync(local.slice(0, local.lastIndexOf('/'))).includes(
        local.split('/').pop(),
      ),
    )
    const result = await page.request.get(new URL(path, origin).href)
    assert(result.ok())
    assert.deepEqual(
      await result.body(),
      readFileSync(decodeURIComponent('public' + path)),
    )
  }
  assert.equal(
    await (await page.request.get(origin + 'robots.txt')).status(),
    200,
  )
  for (const width of [1920, 1440, 1366, 1281, 1081, 1080, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto(origin)
    await page.waitForSelector('h1')
    await page.locator('.portrait img').evaluate((img) => img.decode())
    assert(
      await page
        .locator('.portrait img')
        .evaluate(
          (img) =>
            Math.abs(
              img.width / img.height - img.naturalWidth / img.naturalHeight,
            ) < 0.01,
        ),
    )
    await checkWidth()
    const header = await page.locator('header').boundingBox()
    assert(header.height >= 64 && header.height <= 70, 'Header at ' + width)
    const menu = page.getByLabel('Navigation', { exact: true })
    if (width <= 1080) await menu.click()
    const download = page.locator('header a[download]:visible')
    if (existsSync(resume)) {
      const box = await download.boundingBox()
      assert(box && box.x >= header.x && box.x + box.width <= header.x + header.width)
      if (width > 1080) {
        const contact = await page.locator('.nav-actions a[href="#contact"]').boundingBox()
        assert.equal(contact.x - box.x - box.width, 12)
        assert.equal(contact.height, box.height)
        const navBox = await page.locator('nav').boundingBox()
        assert(navBox.x + navBox.width < box.x, 'Navbar spacing at ' + width)
      }
      assert.equal(
        await download.getAttribute('href'),
        '/Resume/Aathi_Sathguru_Professional_Resume.pdf',
      )
      const pending = page.waitForEvent('download')
      if (width === 1440 || width === 390) await download.click()
      else await download.press('Enter')
      const file = await pending
      assert.equal(file.suggestedFilename(), 'Aathi_Sathguru_Professional_Resume.pdf')
      assert.deepEqual(readFileSync(await file.path()), readFileSync(resume))
      assert.equal(page.url(), origin)
    } else {
      assert.equal(await download.count(), 0)
      if (width <= 1080) await menu.click()
    }
    await page.locator('.drawer').waitFor({ state: 'detached' })
    const events = await page.locator('.events').evaluate((list) => {
      const bounds = list.getBoundingClientRect()
      const axis = bounds.left + parseFloat(getComputedStyle(list, '::before').left)
      return Array.from(list.querySelectorAll('.event-row'), (row) => {
        const rect = row.getBoundingClientRect()
        const node = getComputedStyle(row, '::after')
        return {
          offset: rect.left + parseFloat(node.left) + parseFloat(node.width) / 2 - axis,
          left: rect.right < axis,
          width: rect.width,
        }
      })
    })
    assert.equal(events.length, 3)
    for (const [index, event] of events.entries()) {
      assert(Math.abs(event.offset) < 1, 'Timeline alignment at ' + width)
      if (width > 800) {
        assert.equal(event.left, index % 2 === 0)
        assert(event.width <= 521)
      }
    }
    assert.deepEqual(
      await page
        .locator('section')
        .evaluateAll((nodes) => nodes.map((n) => n.id)),
      nav.map((n) => n.toLowerCase()),
    )
    assert.equal(await page.locator('.skill').count(), skills.length)
    assert.equal(await page.locator('.credential').count(), credentials.length)
    assert.equal(
      await page
        .locator('.credential')
        .evaluateAll((nodes) => new Set(nodes.map((n) => n.offsetLeft)).size),
      width > 1080 ? 3 : width > 660 ? 2 : 1,
    )
    assert.equal(
      await page.locator('.coding a').first().getAttribute('href'),
      'https://leetcode.com/u/aathi_sathguru_/',
    )
    assert(
      await page
        .locator('a[target="_blank"]')
        .evaluateAll((links) =>
          links.every(
            (a) => a.protocol === 'https:' && a.rel.includes('noopener'),
          ),
        ),
    )
    if (width <= 1080) {
      await page.getByLabel('Navigation', { exact: true }).click()
      await page.locator('.drawer a[href="#projects"]').click()
      await page.locator('.drawer').waitFor({ state: 'detached' })
    } else {
      for (const name of nav) {
        const hash = '#' + name.toLowerCase()
        await page.locator('nav a[href="' + hash + '"]').click()
        await page.waitForURL('**/' + hash)
      }
      await page.getByText('View My Projects').click()
    }
    if (width === 1440 || width === 390) {
      for (const project of projects) {
        const path = '/projects/' + project.slug
        await page.locator('a[href="' + path + '"]').click()
        await page.waitForSelector('.study')
        assert.equal(await page.locator('h1').innerText(), project.title)
        await checkWidth()
        await page.getByText('Expand diagram').click()
        await page.locator('dialog[open] .flow').waitFor()
        await page.keyboard.press('Escape')
        await page
          .getByText(/Back to Projects/)
          .first()
          .click()
        await page.waitForURL('**/#projects')
        await page.waitForSelector('.credential')
      }
      for (const [i, credential] of credentials.entries()) {
        const card = page.locator('.credential').nth(i)
        assert.equal(
          await card
            .locator('.credential-actions > a')
            .evaluateAll((links) => links[0]?.href || null),
          credential.linkedin || null,
        )
        for (const [j, file] of credential.files.entries()) {
          const thumb = card.locator('.credential-thumbs button').nth(j)
          await thumb.scrollIntoViewIfNeeded()
          await thumb.locator('img').evaluate((img) => img.decode())
          await thumb.click()
          const modal = page.locator('dialog[open]')
          const image = modal.locator('img')
          await image.evaluate((img) => img.decode())
          assert.equal(await image.getAttribute('src'), file.url)
          const before = await image.boundingBox()
          await modal.getByLabel('Zoom in').click()
          assert((await image.boundingBox()).width > before.width)
          const [download] = await Promise.all([
            page.waitForEvent('download'),
            modal.getByLabel('Download').click(),
          ])
          assert.deepEqual(
            readFileSync(await download.path()),
            readFileSync('public' + decodeURIComponent(file.url)),
          )
          if (j === 0 && credential.files.length === 2) {
            await modal.getByLabel('Next badge').click()
            assert.equal(
              await image.getAttribute('src'),
              credential.files[1].url,
            )
          }
          if (i % 2) await page.mouse.click(6, 6)
          else await page.keyboard.press('Escape')
          await modal.waitFor({ state: 'detached' })
        }
        await card.getByText('View Certificate').click()
        await page.locator('dialog[open]').getByLabel('Close').click()
      }
    }
  }
  for (const [label, value] of [
    ['Copy email', profile.email],
    ['Copy Number', profile.phone],
  ]) {
    await page.getByLabel(label, { exact: true }).click()
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      value,
    )
  }
  assert.equal(
    await page.locator('.contact-details a').last().getAttribute('href'),
    'tel:+916282453839',
  )
  assert.equal(
    await page.locator('.contact-details a').first().getAttribute('href'),
    'mailto:' + profile.email,
  )
  if (await page.getByText('Open email draft').count()) {
    await page.getByLabel('Full Name').fill('Test')
    await page.getByLabel('Email Address').fill('test@example.org')
    await page.getByLabel('Message', { exact: true }).fill('   ')
    await page.getByText('Open email draft').click()
    await page.getByText(/Please enter your name/).waitFor()
    await page.getByLabel('Message', { exact: true }).fill('Draft')
    await page.getByText('Open email draft').click()
    await page.getByText('Send the draft in your email app.').waitFor()
  }
  for (const p of projects) {
    await page.goto(origin + 'projects/' + p.slug)
    await page.waitForSelector('.study')
    assert.equal(await page.title(), p.title + ' | ' + profile.title)
  }
  await page.goto(origin + 'missing-page')
  await page.getByText('Page not found').waitFor()
  assert.deepEqual(errors, [])
  console.log(
    'Public routes, responsive layout, previews, files, contact and browser console passed.',
  )
} finally {
  await browser.close()
  server.httpServer.close()
}
