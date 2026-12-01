import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { confirmedFacts } from '../../src/data/facts'
import { archive, archiveCategoryLabels } from '../../src/data/archive'
import { figures } from '../../src/data/figures'
import { videos } from '../../src/data/videos'
import { mediaAccounts } from '../../src/data/media'
import { timeline } from '../../src/data/timeline'
import { ui } from '../../src/i18n/ui'

/** Every string a page can render, from every source: facts, the Story, UI
 *  labels, archive captions and labels, figures, videos, media and timeline
 *  overrides. `source` and `note` are skipped because no page renders them. */
function renderedStrings(): { where: string; text: string }[] {
  const out: { where: string; text: string }[] = []
  const walk = (v: unknown, where: string) => {
    if (typeof v === 'string') out.push({ where, text: v })
    else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`))
    else if (v && typeof v === 'object') {
      for (const [k, x] of Object.entries(v)) {
        if (k === 'source' || k === 'note') continue
        walk(x, `${where}.${k}`)
      }
    }
  }
  walk(confirmedFacts, 'facts')
  walk(archive, 'archive')
  walk(archiveCategoryLabels, 'archiveCategoryLabels')
  walk(figures, 'figures')
  walk(videos, 'videos')
  walk(mediaAccounts, 'media')
  walk(timeline, 'timeline')
  walk(ui, 'ui')
  for (const locale of ['en', 'zh-hant']) {
    walk(readFileSync(`src/content/story/${locale}.md`, 'utf8'), `story/${locale}`)
  }
  return out
}

// A "first … Asian(-)American" or 首位／第一位 … 亞裔 claim. The word alone is
// legitimate: a recognition caption quotes a clipping about "Arcadia's Asian
// community" / 「Arcadia 亞裔社區」.
const FIRST_ASIAN_EN = /\bfirst\b[^.;\n]{0,60}\bAsian\b/i
const FIRST_ASIAN_ZH = /(首位|第一位)[^。，；\n]{0,12}亞裔|亞裔[^。，；\n]{0,12}(首位|第一位)/
const PHD_EN = /Ph\.?\s?D/i
const PHD_ZH = /博士學位|哲學博士/

// Fixed wordings for the life site (global constraints, Task 3). Each of these
// is a decision already made elsewhere, so a fact that drifts from it is a
// regression, not a style choice.

/** The ids Task 4 builds pages from. An interface: renaming one breaks pages. */
const REQUIRED_IDS = [
  'chinese-name',
  'ntu-md',
  'alabama-residency',
  'license-1979',
  'family-physician',
  'aca-founded-1982',
  'council-terms',
  'first-chinese-american-council',
  'first-chinese-american-mayor',
  'mayor-2003',
  'library-groundbreaking-1995',
  'historymakers-2026',
] as const

const fact = (id: string) => confirmedFacts.find((f) => f.id === id)

describe('fixed wordings', () => {
  it('every fact id the pages depend on exists', () => {
    const missing = REQUIRED_IDS.filter((id) => !fact(id))
    expect(missing, `missing fact ids: ${missing.join(', ')}`).toEqual([])
  })

  // The archive item newspaper31226 says "first Asian-American mayor". That
  // wording is deliberately not used; the approved one is "first
  // Chinese-American", which both Arcadia Weekly records support.
  it('the "first Asian American" patterns catch the claim, not the word', () => {
    expect(FIRST_ASIAN_EN.test("Arcadia's first Asian-American mayor")).toBe(true)
    expect(FIRST_ASIAN_ZH.test('Arcadia 首位亞裔市長')).toBe(true)
    expect(FIRST_ASIAN_EN.test("on Dr. Chang's influence in Arcadia's Asian community")).toBe(false)
    expect(FIRST_ASIAN_ZH.test('報導張醫師對 Arcadia 亞裔社區的影響')).toBe(false)
  })

  it('no rendered string claims a "first Asian American" or 首位亞裔', () => {
    const all = renderedStrings()
    expect(all.length).toBeGreaterThan(100)
    const hits = all
      .filter(({ text }) => FIRST_ASIAN_EN.test(text) || FIRST_ASIAN_ZH.test(text))
      .map(({ where }) => where)
    expect(hits).toEqual([])
  })

  // Spec: both sites keep their own copy of the facts they share, and each
  // copy names the other.
  it('shared facts name the other site', () => {
    for (const id of ['aca-founded-1982', 'council-terms', 'mayor-2003', 'historymakers-2026']) {
      expect(fact(id)?.source, id).toMatch(/minmeychang\.com/)
    }
  })

  it('council terms read 1994–98 and 2000–04', () => {
    const en = fact('council-terms')?.en ?? ''
    expect(en).toContain('1994–98')
    expect(en).toContain('2000–04')
  })

  it('the mayoralty is April–July 2003', () => {
    expect(fact('mayor-2003')?.en).toMatch(/April to July 2003/)
  })

  // Confirmed by the shengchangmd owner 2026-07-29. shengchangmd's first
  // scaffold shipped an invented Chinese name for him; this pins the real one.
  it('the Chinese name is 張勝雄', () => {
    expect(fact('chinese-name')?.zhHant).toBe('張勝雄')
  })

  it('no rendered string claims a Ph.D.', () => {
    expect(PHD_EN.test('M.D., Ph.D.')).toBe(true)
    expect(PHD_ZH.test('哲學博士')).toBe(true)
    // The award's name carries 博士 (Dr. Dan S. Louie Jr.); that is not a degree claim.
    expect(PHD_ZH.test('呂國芳博士終身成就獎')).toBe(false)
    const hits = renderedStrings()
      .filter(({ text }) => PHD_EN.test(text) || PHD_ZH.test(text))
      .map(({ where }) => where)
    expect(hits).toEqual([])
  })

  // shengchangmd publishes the license number and the year 1979, and keeps the
  // issue day unpublished on purpose (practice.ts, licenseIssuedDate). The life
  // site matches it: no fact field may carry the day, rendered or not.
  it('never states the license issue day', () => {
    for (const f of confirmedFacts) {
      for (const text of [f.en, f.zhHant, f.source ?? '', f.note ?? '']) {
        expect(text, f.id).not.toMatch(/February\s+13/i)
        expect(text, f.id).not.toMatch(/2\s*月\s*13\s*日|二月十三日/)
      }
    }
  })

  // The civic facts must not lean on the practice site's About page: Phase E
  // removes that content, which would leave the citation pointing at nothing.
  it('no source cites the shengchangmd.com About page', () => {
    for (const f of confirmedFacts) {
      expect(f.source ?? '', f.id).not.toMatch(/shengchangmd\.com About/i)
    }
  })
})
