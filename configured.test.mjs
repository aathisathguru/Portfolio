import { build, preview } from 'vite'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Use a separate build so the test form ID never enters the deployment directory.
for (const setting of [
  'testform',
  'https://formspree.io/f/testform/',
  'https://example.invalid/f/testform',
  '',
]) {
  await testForm(setting)
}
async function testForm(setting) {
  const outDir = await mkdtemp(join(tmpdir(), 'portfolio-contact-'))
  let server, browser
  try {
    await build({
      logLevel: 'error',
      build: { outDir, emptyOutDir: false },
      define: {
        'import.meta.env.VITE_FORMSPREE_FORM_ID': JSON.stringify(setting),
      },
    })
    server = await preview({
      build: { outDir },
      preview: { host: '127.0.0.1', port: 4192, strictPort: true },
    })
    browser = await chromium.launch({
      channel: process.env.BROWSER_CHANNEL || 'msedge',
    })
    const page = await browser.newPage({
      viewport: { width: 375, height: 820 },
      reducedMotion: 'reduce',
    })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.route('https://**/*', (route) => route.abort())
    await page.route('**/api/leetcode*', (route) => route.fulfill({ json: {} }))
    let status = 429,
      accepted = false,
      requests = 0
    await page.route('https://formspree.io/f/testform', async (route) => {
      const request = route.request()
      assert.equal(request.method(), 'POST')
      assert.match(request.postDataBuffer().toString(), /test@example.org/)
      requests++
      await route.fulfill({
        status,
        json: { ok: accepted },
        headers: { 'Access-Control-Allow-Origin': '*' },
      })
    })
    await page.goto(server.resolvedUrls.local[0] + '#contact')
    if (!setting || setting.startsWith('https://example.invalid')) {
      const draft = page.getByRole('button', { name: 'Open email draft' })
      await draft.waitFor()
      await page.getByLabel('Full Name').fill('Test')
      await page.getByLabel('Email Address').fill('test@example.org')
      await page.getByLabel('Message', { exact: true }).fill('Draft only')
      await draft.click()
      await page.getByText('Send the draft in your email app.').waitFor()
      assert.equal(requests, 0)
      assert.deepEqual(errors, [])
      console.log(
        setting
          ? 'Untrusted form URL rejected.'
          : 'Unconfigured email draft passed.',
      )
      return
    }
    const submit = page.getByRole('button', { name: 'Send Message' })
    await submit.click()
    assert.equal(requests, 0)
    await page.getByLabel('Full Name').fill('Test')
    await page.getByLabel('Email Address').fill('test@example.org')
    assert.equal(await page.getByLabel('Subject').count(), 0)
    const message = page.getByLabel('Message', { exact: true })
    await message.fill('Test')
    await submit.click()
    await page.getByText('Too many messages.', { exact: false }).waitFor()
    status = 200
    await submit.click()
    await page.getByText(/Delivery could not be confirmed/).waitFor()
    assert.equal(await message.inputValue(), 'Test')
    accepted = true
    await submit.click()
    await page.getByText(/accepted for delivery/).waitFor()
    assert.equal(await message.inputValue(), '')
    assert.equal(requests, 3)
    assert.deepEqual(errors, [])
    console.log(
      'Form validation, rate limit, rejected and accepted responses passed (mocked).',
    )
  } finally {
    await browser?.close()
    server?.httpServer.close()
    await rm(outDir, { recursive: true, force: true })
  }
}
