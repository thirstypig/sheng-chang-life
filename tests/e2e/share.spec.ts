import { test, expect } from '@playwright/test'
import { stubShare, sharedData } from './helpers'

// Promoted from .playwright-mcp/share-check.js. Photo share tests return in
// Task 7 along with the gallery.

const LOCALES = [
  { tag: 'en', P: '' },
  { tag: 'zh', P: '/zh-hant' },
] as const

for (const { tag, P } of LOCALES) {
  test.describe(tag, () => {
    test.beforeEach(async ({ page }) => page.setViewportSize({ width: 390, height: 844 }))

    test('the top share button sends the page link and no text', async ({ page }) => {
      await page.goto(P + '/story/')
      await stubShare(page)
      await expect(page.locator('footer [data-share]')).toHaveCount(0)
      const top = page.locator('nav [data-share]')
      await expect(top).toHaveCount(1)
      expect((await top.boundingBox())!.y).toBeLessThan(100)
      await top.click()
      const d = await sharedData(page)
      expect(d?.url).toMatch(new RegExp(`${P}/story/?$`))
      expect(d && 'text' in d).toBe(false)
    })
  })
}
