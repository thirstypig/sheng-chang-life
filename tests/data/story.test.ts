import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { confirmedFacts } from '../../src/data/facts'

// The Story is prose, so it cannot render from fact ids the way the timeline
// does. These checks are the structural part of "states only what the facts
// state": every number it prints must be one a fact prints, and both locales
// must print the same numbers. They cannot judge a sentence's meaning; the
// sentence-by-fact mapping is in the Task 4 report, for Dr. Chang's read.

const read = (locale: string) => {
  const path = `src/content/story/${locale}.md`
  if (!existsSync(path)) return ''
  return readFileSync(path, 'utf8').replace(/^---[\s\S]*?---/, '')
}
const en = read('en')
const zh = read('zh-hant')

const numbers = (text: string) => new Set(text.match(/\d+/g) ?? [])
const factNumbers = (key: 'en' | 'zhHant') =>
  new Set(confirmedFacts.flatMap((f) => f[key].match(/\d+/g) ?? []))

describe('Story', () => {
  it('exists in both locales', () => {
    expect(en.trim().length).toBeGreaterThan(200)
    expect(zh.trim().length).toBeGreaterThan(100)
  })

  it('prints no number that no fact prints', () => {
    const enFacts = factNumbers('en')
    const zhFacts = factNumbers('zhHant')
    expect([...numbers(en)].filter((n) => !enFacts.has(n))).toEqual([])
    expect([...numbers(zh)].filter((n) => !zhFacts.has(n))).toEqual([])
  })

  // Parity, structurally: a year in one locale and not the other means one
  // version says something the other does not. Two-digit term ends
  // (1994–98) are compared as written in each language's fact.
  it('both locales print the same four-digit years', () => {
    // English abbreviates a range's end (1994–98); expand it before comparing.
    const years = (t: string) => {
      const found = new Set(t.match(/\b(19|20)\d{2}\b/g) ?? [])
      for (const m of t.matchAll(/\b((?:19|20)\d)\d–(\d)(\d)\b/g)) {
        found.add(`${m[1].slice(0, 2)}${m[2]}${m[3]}`)
      }
      return [...found].sort()
    }
    const zhYears = [...new Set(zh.match(/(19|20)\d{2}/g) ?? [])].sort()
    expect(years(en).length).toBeGreaterThan(5)
    expect(zhYears).toEqual(years(en))
  })

  it('keeps the fixed wordings', () => {
    expect(en).not.toMatch(/Asian[- ]American/i)
    expect(zh).not.toMatch(/亞裔/)
    expect(en).not.toMatch(/Ph\.?\s?D/i)
    expect(zh).not.toMatch(/博士學位|哲學博士/)
    expect(zh).not.toMatch(/醫生|聯繫|信息/)
  })

  // Adjectives that assert something no fact states.
  it('carries no unsourced praise', () => {
    expect(en).not.toMatch(/\b(beloved|pioneer\w*|devoted|tireless\w*|dedicated|legendary|renowned|trailblaz\w*|visionary)\b/i)
    expect(zh).not.toMatch(/敬愛|先驅|鞠躬盡瘁|無私|傑出|卓越|開創/)
  })

  it('links nowhere it must not', () => {
    for (const text of [en, zh]) {
      expect(text).not.toMatch(/arcadiahistory\.andornot\.net\/(?!en\/permalink\/)/)
    }
  })

  // The one outbound link to his wife's site: her name in the 1982 sentence,
  // locale-correct, and nowhere else.
  // An exact allowlist, in reading order: a link nobody chose fails here.
  // 2026-12-07: the association's site and the Chamber's post for the 44th
  // gala (owner-supplied; the gala's flyer is cited in facts.ts).
  it('story links minmeychang.com in both locales, and only the chosen links', () => {
    expect(en).toContain('[Min Mey Chang](https://minmeychang.com/)')
    expect(zh).toContain('[張馬敏妹](https://minmeychang.com/zh-hant/)')
    const urls = (t: string) => [...t.matchAll(/\]\((https?:[^)]+)\)/g)].map((m) => m[1])
    const gala = 'https://arcadiacachamber.org/arcadia-chinese-association-44th-annual-gala-is-december-6/'
    expect(urls(en)).toEqual(['https://minmeychang.com/', 'https://arcadiachineseassociation.org/', gala])
    expect(urls(zh)).toEqual(['https://minmeychang.com/zh-hant/', 'https://arcadiachineseassociation.org/', gala])
  })

  // Tailwind preflight makes anchors inherit color and drop the underline, so
  // without this rule the link is indistinguishable from the paragraph.
  it('styles story links with the brand token and an underline', () => {
    const css = readFileSync('src/styles/global.css', 'utf8')
    const rule = css.match(/\.prose-story a \{([^}]*)\}/)?.[1] ?? ''
    expect(rule).toMatch(/color:\s*var\(--brand\)/)
    expect(rule).toMatch(/text-decoration:\s*underline/)
  })
})
