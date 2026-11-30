import { test, expect } from '@playwright/test'
import { allRoutes, locales, pagePath, pressLargerText, stubShare, sharedData, type Locale } from './helpers'
import { practiceLink } from '../../src/data/practice-link'
import { ui } from '../../src/i18n/ui'

const norm = (p: string) => p.replace(/\/$/, '') || '/'
const path = (page: { url(): string }) => norm(new URL(page.url()).pathname)

// ---------------------------------------------------------------------------
// The practice link: a patient who searched Dr. Chang's name lands here.
// CI never navigates off-site, so these assert the href and that the control
// is visible and clickable (trial click: full actionability, no navigation).
// ---------------------------------------------------------------------------
for (const locale of locales) {
  test(`${locale}: the practice link and phone are on every page, visible and clickable`, async ({ page }) => {
    const href = locale === 'en' ? practiceLink.hrefEn : practiceLink.hrefZhHant
    const label = locale === 'en' ? ui.en.practiceLink : ui['zh-hant'].practiceLink
    for (const route of allRoutes) {
      await page.goto(pagePath(locale, route.id))
      const link = page.locator('footer').getByRole('link', { name: label })
      await expect(link, route.id).toHaveAttribute('href', href)
      await link.scrollIntoViewIfNeeded()
      await expect(link, route.id).toBeVisible()
      await link.click({ trial: true })

      const phone = page.locator('footer').getByRole('link', { name: practiceLink.phone })
      await expect(phone, route.id).toHaveAttribute('href', practiceLink.tel)
      await expect(phone, route.id).toBeVisible()
    }
  })
}

// ---------------------------------------------------------------------------
// Language switch round trip, every route.
// ---------------------------------------------------------------------------
for (const locale of locales) {
  test(`${locale}: the language switch round-trips on every route`, async ({ page }) => {
    const other: Locale = locale === 'en' ? 'zh-hant' : 'en'
    for (const route of allRoutes) {
      await page.goto(pagePath(locale, route.id))
      await page.locator(`nav a[hreflang]`).click()
      await expect(page.locator('html'), route.id).toHaveAttribute('lang', other === 'en' ? 'en' : 'zh-Hant')
      expect(path(page), `${route.id} -> ${other}`).toBe(norm(pagePath(other, route.id)))
      await page.locator(`nav a[hreflang]`).click()
      await expect(page.locator('html'), route.id).toHaveAttribute('lang', locale === 'en' ? 'en' : 'zh-Hant')
      expect(path(page), `${route.id} back to ${locale}`).toBe(norm(pagePath(locale, route.id)))
    }
  })
}

// ---------------------------------------------------------------------------
// Theme toggle persists across navigation and reload.
// ---------------------------------------------------------------------------
test.describe('theme', () => {
  test.use({ colorScheme: 'light' })

  test('the toggle sticks across navigation and reload, and changes the page color', async ({ page }) => {
    await page.goto(pagePath('en', 'home'))
    const surface = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)
    const light = await surface()
    await page.locator('[data-theme-toggle]').first().click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    const dark = await surface()
    expect(dark).not.toBe(light)

    // navigate by clicking, as a reader does
    await page.locator('.nav-grid a', { hasText: ui.en.navStory }).click()
    await expect(page).toHaveURL(/\/story\/?$/)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    expect(await surface()).toBe(dark)

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    expect(await surface()).toBe(dark)

    // and into the other locale
    await page.locator('nav a[hreflang]').click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    // toggling back persists too
    await page.locator('[data-theme-toggle]').first().click()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(await surface()).toBe(light)
  })
})

// ---------------------------------------------------------------------------
// Recognition lightbox: open, arrows, close (button and Escape), share URL.
// ---------------------------------------------------------------------------
for (const locale of locales) {
  const P = locale === 'en' ? '' : '/zh-hant'
  test.describe(`${locale} recognition lightbox`, () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 1024, height: 800 })
      await page.goto(pagePath(locale, 'recognition'))
    })

    test('opens on a tile, arrow keys move, Escape and the close button close', async ({ page }) => {
      const tiles = page.locator('a.archive-open')
      const total = await tiles.count()
      expect(total).toBeGreaterThan(1)
      const dialog = page.locator('dialog.lightbox')
      const count = dialog.locator('.lb-count')

      await expect(dialog).not.toHaveAttribute('open', '')
      await tiles.first().click()
      await expect(dialog).toHaveAttribute('open', '')
      await expect(count).toHaveText(`1 / ${total}`)

      await page.keyboard.press('ArrowRight')
      await expect(count).toHaveText(`2 / ${total}`)
      await page.keyboard.press('ArrowLeft')
      await expect(count).toHaveText(`1 / ${total}`)

      await page.keyboard.press('Escape')
      await expect(dialog).not.toHaveAttribute('open', '')

      await tiles.nth(1).click()
      await expect(count).toHaveText(`2 / ${total}`)
      await dialog.locator('.lb-close').click()
      await expect(dialog).not.toHaveAttribute('open', '')
    })

    // Chosen over granting clipboard permission: WebKit has no clipboard-write
    // permission to grant (docs/solutions/test-failures/playwright-e2e-traps.md,
    // trap 5). So this asserts the URL the button hands to the share sheet,
    // and that the page at that URL was built.
    test('the Share button sends this photo\'s /photo/<id>/ page, which exists', async ({ page }) => {
      const first = page.locator('a.archive-open').first()
      const id = (await first.getAttribute('data-id'))!
      await first.click()
      await stubShare(page)
      await page.locator('dialog.lightbox [data-share]').click()
      const shared = await sharedData(page)
      expect(new URL(shared!.url!).pathname).toBe(`${P}/photo/${id}/`)
      const response = await page.request.get(`${P}/photo/${id}/`)
      expect(response.status()).toBe(200)
    })
  })
}

// ---------------------------------------------------------------------------
// No sideways scroll on a 320 / 390px phone at the site's largest text (1.6x),
// reached by pressing the real A+ button. tests/e2e/large-text.spec.ts sweeps
// four widths x three sizes by setting the CSS variable; this one drives the
// control a reader uses, covers the gated family page as well, and checks the
// footer's practice link stays inside the screen.
// ---------------------------------------------------------------------------
for (const width of [320, 390]) {
  for (const locale of locales) {
    test(`${locale} ${width}px at 1.6x via the A+ button: no horizontal overflow, practice link on screen`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      const failures: string[] = []
      for (const route of allRoutes) {
        await page.goto(pagePath(locale, route.id))
        await pressLargerText(page)
        expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--type-scale').trim())).toBe('1.6')
        const r = await page.evaluate(() => ({
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
        }))
        if (r.sw > r.cw) failures.push(`${route.id}: scrollWidth ${r.sw} > clientWidth ${r.cw}`)

        const box = await page
          .locator('footer a[href^="https://shengchangmd.com"]')
          .boundingBox()
        if (!box || box.x < 0 || box.x + box.width > r.cw + 1) {
          failures.push(`${route.id}: practice link outside the screen (${JSON.stringify(box)})`)
        }
      }
      expect(failures, failures.join('\n')).toEqual([])
    })
  }
}
