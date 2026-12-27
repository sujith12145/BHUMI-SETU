/**
 * Run from the repository root with Node 22.13+ and Playwright available.
 *   node scripts/test-case-ui.mjs
 * Optional BHUMI_PLAYWRIGHT_PATH points to the package directory or its entry
 * file, BHUMI_CHROME_PATH points to a Chromium/Chrome executable.
 * No running Vite process or on-disk register is needed.
 */
import assert from 'node:assert/strict'
import { statSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { createServer } from 'vite'
import { createRegisterMiddleware } from '../backend/register/demo.mjs'

const supplied = process.env.BHUMI_PLAYWRIGHT_PATH
const playwright = supplied
  ? pathToFileURL(statSync(supplied).isDirectory() ? resolve(supplied, 'index.mjs') : supplied).href
  : 'playwright'
const { chromium } = await import(playwright)
const register = createRegisterMiddleware({ dbPath: ':memory:', seed: [] })

// Use the real shell, with isolated in-memory data and no production register writes.
const vite = await createServer({
  configFile: false, define: { __DEMONSTRATION__: 'true' },
  cacheDir: 'node_modules/.vite-case-ui',
  server: { host: '127.0.0.1', port: 0, hmr: false, open: false },
  plugins: [{
    name: 'case-ui-test',
    configureServer(server) { server.middlewares.use(register) },
  }],
})
let browser
try {
  await vite.listen()
  browser = await chromium.launch({ headless: true, executablePath: process.env.BHUMI_CHROME_PATH })
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(30000)

  const label = name => page.getByLabel(name).first()
  const fill = (name, value) => label(name).fill(value)
  const click = name => page.getByRole('button', { name, exact: true }).click()
  async function checkWidth() {
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    assert.ok(width <= 390, `Case view overflows mobile viewport at ${width}px`)
  }
  const url = new URL('/', vite.resolvedUrls.local[0])
  await page.goto(url.href, {timeout: 60000})
  await click('New proposal')
  await fill('Project name', 'Smoke Test')
  await fill('Requiring agency', 'Agency 1')
  await label('Sector').selectOption('Irrigation')
  await label('State or union territory').selectOption('Gujarat')
  await fill('District', 'Test district')
  await fill('Project purpose', 'Test')
  await fill('Target date', '2028-02-10')
  await checkWidth()
  await click('Continue')
  await fill('Village', 'Test village')
  await fill('Survey number', '24/B')
  await fill('Area (ha)', '12.25')
  await fill('Affected families', '4')
  await fill('Displaced families', '1')
  await checkWidth()
  await click('Continue')
  await click('Submit proposal')

  await label('Action').selectOption('return')
  await click('Switch to Collector')
  await fill('Decision or reference', 'Please revise purpose')
  await click('Return for correction')
  await click('Switch to Agency')
  await click('Revise proposal')
  await fill('Project purpose', 'Revised test purpose')
  await click('Continue')
  await click('Continue')
  await fill('Correction note', 'Updated purpose')
  await click('Resubmit proposal')
  await click('Switch to Collector')
  await click('Approve proposal')

  await click('Switch to Surveyor')
  await checkWidth()
  await fill('Field observations', 'Survey A')
  await page.context().setOffline(true)
  await click('Record field survey')
  await page.getByText('Survey pending sync').waitFor()
  await page.context().setOffline(false)
  await click('Switch to Collector')
  await page.locator('.cw-tabs').getByRole('button', { name: /Documents/ }).click()
  for (const version of [1, 2]) {
    await page.locator('input[type=file]').setInputFiles({
      name: 'test.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 test ' + version),
    })
    await click('Upload document')
    await page.getByText('Download v' + version).waitFor()
  }
  await page.getByRole('button', { name: /Parcels/ }).first().click()
  await fill('Decision or reference', 'Issue notice')
  await click('Issue notification')
  await fill('Amount', '1000')
  await fill('Decision or reference', 'Award')
  await click('Declare award')
  await click('Switch to Finance')
  await fill('Amount', '1000')
  await fill('Decision or reference', 'Payment')
  await click('Record payment')
  await click('Switch to Rehabilitation')
  await fill('Families settled', '1')
  await fill('Decision or reference', 'R&R')
  await click('Record R&R delivery')
  await click('Switch to Collector')
  await fill('Decision or reference', 'Possession')
  await click('Record possession')
  await checkWidth()
  await click('Close case')
  await page.getByText('Case closed', { exact: true }).first().waitFor()

  const result = await page.request.get(new URL('/api/register', url).href,
    { headers: { 'x-demo-role': 'Auditor' } })
  assert.equal(result.status(), 200)
  const cases = await result.json()
  assert.equal(cases.length, 1)
  const [record] = cases
  assert.equal(record.stage, 'Closed')
  assert.equal(record.purpose, 'Revised test purpose')
  assert.deepEqual(record.documents.map(d => d.version), [2, 1])
  assert.equal(record.history.filter(c => c.action === 'survey').length, 1)
  assert.equal(record.parcels[0].gps.lat, null)
  assert.equal(record.parcels[0].paid, 1000)
  assert.equal(record.parcels[0].settled, 1)
  assert.equal(record.parcels[0].step, 'Complete')
  assert.deepEqual(errors, [])
  console.log('PASS mobile acquisition workflow, corrections, offline survey retry, versions and closure')
} finally {
  await browser?.close()
  await vite.close()
  register.close()
}

