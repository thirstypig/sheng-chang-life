import { test, expect } from '@playwright/test'

test('the home page loads in both languages', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Sheng Chang/)
  await page.goto('/zh-hant/')
  await expect(page).toHaveTitle(/張勝雄/)
})
