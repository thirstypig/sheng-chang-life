import { test, expect, type Page } from '@playwright/test'
import { allRoutes, locales, pagePath, setTheme, freezeTransitions, lowContrast } from './helpers'

// Rendered contrast: every route, both languages, both themes, at rest and
// with each link and button hovered. tests/styles/contrast.test.ts checks the
// token pairs; this checks which token a component actually paints on which
// surface, the one thing a token test cannot see (shengchangmd PR #104).

async function hoverFailures(page: Page): Promise<string[]> {
  const failures: string[] = []
  const targets = page.locator('a:visible, button:visible')
  const n = await targets.count()
  for (let i = 0; i < n; i++) {
    const target = targets.nth(i)
    try {
      await target.hover({ timeout: 2000 })
    } catch {
      continue // covered or off-screen: a reader cannot hover it either
    }
    for (const f of await lowContrast(page, target)) failures.push(`hover ${f}`)
  }
  return failures
}

for (const theme of ['light', 'dark'] as const) {
  for (const locale of locales) {
    for (const route of allRoutes) {
      test(`${theme} ${locale} ${route.id}: all text meets WCAG AA, at rest and on hover`, async ({ page }) => {
        await setTheme(page, theme)
        await page.goto(pagePath(locale, route.id))
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        await freezeTransitions(page)
        const failures = [...(await lowContrast(page)), ...(await hoverFailures(page))]
        expect(failures, failures.join('\n')).toEqual([])
      })
    }
  }
}
