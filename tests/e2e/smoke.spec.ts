import { test, expect } from '@playwright/test'

test('the home page loads in both languages', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Sheng Chang/)
  await page.goto('/zh-hant/')
  await expect(page).toHaveTitle(/張勝雄/)
})

// Owner, 2026-12-07 (design review): the Story's Links section puts one link
// on each line, each at least 44px tall. The association's four links had
// been one wrapped row of ~20px links joined by "·", which left a stray dot
// at the end of a line.
for (const path of ['/story/', '/zh-hant/story/']) {
  test(`${path}: each Links-section link is on its own line and at least 44px tall`, async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(path)
      const boxes = await page.locator('[aria-labelledby="story-links"] a').evaluateAll((as) =>
        as.map((a) => { const r = a.getBoundingClientRect(); return { top: Math.round(r.top), h: r.height, text: a.textContent?.trim() } }),
      )
      expect(boxes.length, `@${width} links`).toBe(5)
      expect(new Set(boxes.map((b) => b.top)).size, `@${width} one per line`).toBe(boxes.length)
      for (const b of boxes) expect(b.h, `@${width} "${b.text}" height`).toBeGreaterThanOrEqual(44)
    }
  })
}
