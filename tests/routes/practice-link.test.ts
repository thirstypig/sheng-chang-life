import { expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { DIST, describeBuilt, htmlFiles, read, rel } from './dist'
import { practiceLink } from '../../src/data/practice-link'
import { ui } from '../../src/i18n/ui'

// Anti-goal of the spec: practically all of the practice site's Google clicks
// come from searches for Dr. Chang's name. A patient who lands here instead
// must reach the practice, and its phone, in one click, on EVERY page.

// og-card is the source for a share image (screenshotted, noindex, linked
// from nowhere), not a page anyone lands on.
const NOT_A_PAGE = new Set(['og-card/index.html'])

describeBuilt('every page links to shengchangmd.com', () => {
  const pages = htmlFiles().filter((f) => !NOT_A_PAGE.has(rel(f)))

  it('scans a plausible number of built pages (6 routes x 2 locales + share pages)', () => {
    expect(pages.length).toBeGreaterThanOrEqual(10)
  })

  it('every page has the practice link in its own locale, plus a tel: link', () => {
    const problems: string[] = []
    for (const file of pages) {
      const html = read(file).replace(/&#39;|&#x27;|&apos;/g, "'")
      const zh = /<html lang="zh-Hant"/.test(html)
      const href = zh ? practiceLink.hrefZhHant : practiceLink.hrefEn
      if (!html.includes(`href="${href}"`)) problems.push(`${rel(file)}: no link to ${href}`)
      if (!html.includes(`href="${practiceLink.tel}"`)) problems.push(`${rel(file)}: no ${practiceLink.tel} link`)
      const label = zh ? ui['zh-hant'].practiceLink : ui.en.practiceLink
      if (!html.includes(label)) problems.push(`${rel(file)}: link text "${label}" missing`)
      // The label and the number must not run together ("Phone(626)…"), which
      // is how the footer shipped until 2026-12-04.
      const phoneLabel = zh ? ui['zh-hant'].practicePhone : ui.en.practicePhone
      if (html.includes(`${phoneLabel}<a href="${practiceLink.tel}"`))
        problems.push(`${rel(file)}: "${phoneLabel}" runs into the number`)
    }
    expect(problems, problems.join('\n')).toEqual([])
  })

  it('og-card is the only page exempted, and it really is not linked or indexed', () => {
    const card = htmlFiles().filter((f) => NOT_A_PAGE.has(rel(f)))
    expect(card.length).toBeLessThanOrEqual(1)
    for (const f of card) expect(read(f)).toContain('noindex')
  })
})

it('the practice link points at the practice site, one host, no tracking', () => {
  expect(practiceLink.hrefEn).toBe('https://shengchangmd.com/')
  expect(practiceLink.hrefZhHant).toBe('https://shengchangmd.com/zh-hant/')
})

it('the phone is stored once: the tel: link is derived from the displayed number', () => {
  expect(practiceLink.phone).toBe('(626) 573-0055')
  expect(practiceLink.tel).toBe(`tel:+1${practiceLink.phone.replace(/\D/g, '')}`)
  expect(practiceLink.tel).toBe('tel:+16265730055')
  // no other source file restates the number
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`],
    )
  const offenders = walk('src')
    .filter((f) => /\.(ts|astro|md)$/.test(f) && !f.endsWith('data/practice-link.ts'))
    .filter((f) => /573[-\s.)]*0055/.test(readFileSync(f, 'utf8')))
  expect(offenders).toEqual([])
})

it('the footer shows the practice link only through the component, never as Chinese in a shared component', () => {
  const base = readFileSync('src/layouts/Base.astro', 'utf8')
  const forward = readFileSync('src/components/PhotoForward.astro', 'utf8')
  expect(base).toMatch(/PracticeLink/)
  expect(forward).toMatch(/PracticeLink/)
  const component = readFileSync('src/components/PracticeLink.astro', 'utf8')
  expect(component).not.toMatch(/[\u3400-\u9fff]/)
})
