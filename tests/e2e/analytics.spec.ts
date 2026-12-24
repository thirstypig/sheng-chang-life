import { test, expect } from '@playwright/test'
import { routes, locales, pagePath } from './helpers'
import { GA4_MEASUREMENT_ID, measurementIdOrNull } from '../../src/data/analytics'

// GA4 (James, 2026-12-23). While the ID is the placeholder, no page may load
// Google's tag or show the notice; once it is real, every page must do both,
// exactly once. Nothing ever reaches Google from localhost.

const id = measurementIdOrNull(GA4_MEASUREMENT_ID)
// Every listed page in both languages, plus the gated family page.
const paths = [
  ...locales.flatMap((locale) => routes.map((r) => pagePath(locale, r.id))),
  '/family/',
  '/zh-hant/family/',
]

const GOOGLE = /google-analytics\.com|googletagmanager\.com/

for (const path of paths) {
  test(`${path}: GA4 ${id ? 'snippet once, silent off the live site' : 'absent'}`, async ({ page }) => {
    const toGoogle: string[] = []
    page.on('request', (r) => GOOGLE.test(r.url()) && toGoogle.push(r.url()))
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const html = await page.content()
    expect(html.split('googletagmanager.com/gtag/js?id=').length - 1).toBe(id ? 1 : 0)
    if (id) expect(html).toContain(`gtag/js?id=${id}`)
    // localhost is not a production host: nothing may reach Google from tests.
    expect(toGoogle).toEqual([])
    await expect(page.locator('[data-analytics-note]')).toHaveCount(id ? 1 : 0)
  })
}

// The same built page, served as if from the live domain, does load the tag.
for (const path of ['/', '/zh-hant/']) {
  test(`${path} on life.shengchangmd.com: loads gtag.js ${id ? 'for the property' : 'never'}`, async ({ page, baseURL }) => {
    const toGoogle: string[] = []
    await page.route(GOOGLE, (r) => {
      toGoogle.push(r.request().url())
      return r.abort()
    })
    await page.route('https://life.shengchangmd.com/**', async (r) => {
      const local = new URL(new URL(r.request().url()).pathname, baseURL).href
      return r.fulfill({ response: await page.request.fetch(local) })
    })
    await page.goto(`https://life.shengchangmd.com${path}`)
    if (id) await expect.poll(() => toGoogle.some((u) => u.includes(`gtag/js?id=${id}`))).toBe(true)
    else expect(toGoogle).toEqual([])
  })
}
