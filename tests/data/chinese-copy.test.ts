import { describe, expect, it } from 'vitest'
import { simplifiedToTraditional } from './simplified-only'
import { renderableFacts } from '../../src/data/facts'
import { archive } from '../../src/data/archive'
import { mediaAccounts } from '../../src/data/media'
import { timeline } from '../../src/data/timeline'
import { readFileSync } from 'node:fs'
import { ui } from '../../src/i18n/ui'

// The existing per-module tests assert that Chinese copy EXISTS and DIFFERS
// from the English. None of them assert it is correct.
//
// This file closes that gap. The standard is 臺灣華語 at college level —
// 正體字, formal 書面語, Taiwan lexis, Taiwan punctuation. Every check below
// encodes a mistake actually made on this project, not a hypothetical one.
//
// It deliberately reads the RENDERED fields only. `note` and `source` are
// internal prose and legitimately contain counter-examples (a fact's note
// may quote a wording it deliberately does not use). Scanning raw files would
// flag that note and teach the wrong lesson.
// That they never reach the page is enforced, not assumed: the postbuild
// scripts/verify-no-notes.mjs fails the build if any note fragment does.

/** `standalone` is false when the component renders a title or heading directly
 *  above this string, which gives an opening anaphor something to refer to.
 *  Press.astro prints `title` and `outlet` above the description; nothing else
 *  in this codebase does. */
type Str = { source: string; where: string; text: string; standalone: boolean }

const SOURCES = ['fact', 'archive', 'media', 'timeline', 'story', 'ui'] as const

/** The data modules start empty on the life site (Tasks 3 to 6 fill them), so
 *  a "collected nothing from this source" floor can only apply to a source that
 *  has data. A source with data and no collected strings still fails, which is
 *  what the floor exists to catch; `ui` always has data. */
const HAS_DATA: Record<(typeof SOURCES)[number], boolean> = {
  fact: renderableFacts.length > 0,
  archive: archive.length > 0,
  media: mediaAccounts.length > 0,
  // Timeline entries render their fact's text (already read as 'fact'), so the
  // only timeline-owned string is an optional display year (Task 4).
  timeline: timeline.some((e) => e.yearDisplay),
  story: true,
  ui: true,
}

/** Every individual reader in the collector, by its `where` label minus the
 *  id. Floored one by one, not per source: three sub-field readers
 *  (affiliation role, archive needs, timeline year) shared a bucket with a
 *  sibling, so deleting one or pointing it at the other language passed
 *  (minmeychang todo 013, item 2). A reader missing from this list fails too.
 *
 *  'archive needs' is deliberately absent: it reads the text of an empty
 *  placeholder frame, and since the last one (the 2001 appointment letter)
 *  was removed on 2026-11-08 there is none to read. If a placeholder with
 *  `needs` returns, the "not in READERS" check below fails — add it back. */
const READERS = [
  'fact',
  'archive',
  'archive caption',
  'media',
  'timeline year',
  'story',
  'ui',
] as const

/** A reader's floor applies only when its source has data. 'archive caption'
 *  and 'timeline year' read optional fields, so they additionally need an
 *  item that sets one. */
const readerHasData = (reader: string) => {
  const source = reader.split(' ')[0] as (typeof SOURCES)[number]
  if (!HAS_DATA[source]) return false
  if (reader === 'archive caption') return archive.some((i) => i.caption)
  if (reader === 'timeline year') return timeline.some((e) => e.yearDisplay)
  return true
}

/** "archive 'x' needs" → "archive needs"; "fact 'x'" → "fact". */
const readerOf = (where: string) => where.replace(/ '[^']*'/, '')

function renderedChinese(): Str[] {
  const out: Str[] = []
  const add = (source: string, where: string, text?: string, standalone = true) => {
    if (text) out.push({ source, where, text, standalone })
  }

  for (const f of renderableFacts) add('fact', `fact '${f.id}'`, f.zhHant)
  for (const i of archive) {
    add('archive', `archive '${i.id}'`, i.zhHant)
    add('archive', `archive '${i.id}' needs`, i.needs?.zhHant)
    add('archive', `archive '${i.id}' caption`, i.caption?.zhHant)
  }
  for (const a of mediaAccounts) add('media', `media '${a.id}'`, a.zhHant)
  for (const e of timeline) {
    add('timeline', `timeline '${e.id}' year`, e.yearDisplay?.zhHant)
  }
  // The Story is per-locale Markdown (src/content/story), one string per
  // paragraph, frontmatter dropped, Markdown links reduced to their visible text.
  const story = readFileSync('src/content/story/zh-hant.md', 'utf8').replace(/^---[\s\S]*?---/, '')
  story
    .split(/\n\s*\n/)
    .map((p) => p.replace(/<[^>]+>/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
    .forEach((p, n) => add('story', `story '${n + 1}'`, p))
  for (const [key, value] of Object.entries(ui['zh-hant'])) {
    if (typeof value === 'string') add('ui', `ui '${key}'`, value)
  }

  return out
}

const strings = renderedChinese()
const isCjk = (ch: string) => {
  const cp = ch.codePointAt(0)!
  return (cp >= 0x3400 && cp <= 0x4dbf) || (cp >= 0x4e00 && cp <= 0x9fff)
}

describe('Taiwan Mandarin copy', () => {
  // Guards the guard. If the collector silently returns nothing — a renamed
  // export, a changed field — every assertion below passes vacuously. This
  // repo has already shipped one test that could not fail; not a second.
  // A total-count floor is NOT enough, and this was found the hard way: with
  // the collector rewired to read `.en`, a floor of 40 still passed, because
  // the six untouched modules cleared it on their own. Every check below would
  // then have been asserting things about English prose. The guard has to be
  // per-source, plus anchors, or it does not guard.
  it('actually collected the rendered Chinese, from every source', () => {
    expect(strings.length).toBeGreaterThan(20)

    for (const source of SOURCES.filter((src) => HAS_DATA[src])) {
      const withCjk = strings.filter(
        (s) => s.source === source && [...s.text].some(isCjk)
      )
      expect(
        withCjk.length,
        `no Chinese collected from '${source}' — that reader is pointed at the wrong field`
      ).toBeGreaterThan(0)
    }

    // Per reader — the finer floor; see READERS.
    const collected = new Set(strings.map((s) => readerOf(s.where)))
    for (const reader of collected) {
      expect(READERS as readonly string[], `reader '${reader}' is not in READERS — add it`).toContain(reader)
    }
    for (const reader of READERS.filter(readerHasData)) {
      const hits = strings.filter((s) => readerOf(s.where) === reader && [...s.text].some(isCjk))
      expect(
        hits.length,
        `no Chinese collected by the '${reader}' reader — it was dropped or points at the wrong field`
      ).toBeGreaterThan(0)
    }

    // Anchors. Both survive a per-source count that is technically non-zero:
    // ui['en'] contains 張勝雄 inside an English meta description, so 'ui'
    // alone would still show CJK if the locale key were swapped.
    expect(
      [...(strings.find((s) => s.where === "ui 'siteName'")?.text ?? '')].some(isCjk),
      'the zh-hant site name is not Chinese — the locale key is probably wrong'
    ).toBe(true)
  })

  // Simplified characters that have a distinct 正體 form and are NOT themselves
  // valid Traditional characters. 台 and 里 are legitimate in Taiwan and must
  // never be flagged; nor may any character identical in both scripts. The
  // first hand-written draft listed 敏 — unchanged in Traditional and sitting
  // in the sibling site's name 張馬敏妹 — so the test failed on a real name and called it 简体.
  //
  // Until 2026-11 this was 60 hand-picked pairs, which caught a paste only if
  // that character happened to be listed: 32 characters in use on the site,
  // including the awards vocabulary 獲 榮 譽 獎, had no simplified twin in it
  // (minmeychang todo 009). The table is now generated from OpenCC with Taiwan variants
  // applied — see scripts/build-simplified-table.mjs for the rule that keeps
  // 台, 里, 后, 几, 峰 and 敏 out of it.
  //
  // The regression: mainland sources get read during research. Three of the
  // sites consulted while sourcing the hospital facts were 简体.
  it('contains no simplified characters', () => {
    const simplified = simplifiedToTraditional
    expect(simplified.size, 'simplified table failed to load').toBeGreaterThan(3000)
    for (const valid of ['台', '里', '后', '几', '峰', '敏', '張', '勝', '雄']) {
      expect(simplified.has(valid), `'${valid}' is valid Traditional and must not be flagged`).toBe(false)
    }

    const found: string[] = []
    for (const { where, text } of strings) {
      for (const ch of text) {
        if (simplified.has(ch)) {
          found.push(`${where}: 简体 '${ch}' should be '${simplified.get(ch)}'`)
        }
      }
    }
    expect(found, found.join('\n  ')).toEqual([])
  })

  // Half-width punctuation is correct inside Latin runs — "Robert M. Hertzberg"
  // and "U.S." are right as written. It is wrong when it touches CJK.
  //
  // The regression: ASCII punctuation is what a keyboard produces by default.
  it('uses full-width punctuation wherever it touches Chinese', () => {
    const halfWidth = new Set([',', ';', ':', '?', '!', '(', ')'])
    const found: string[] = []

    for (const { where, text } of strings) {
      const chars = [...text]
      chars.forEach((ch, i) => {
        if (!halfWidth.has(ch)) return
        const prev = chars[i - 1]
        const next = chars[i + 1]
        if ((prev && isCjk(prev)) || (next && isCjk(next))) {
          found.push(`${where}: half-width '${ch}' adjacent to Chinese in "${text}"`)
        }
      })
    }
    expect(found, found.join('\n  ')).toEqual([])
  })

  // Every string renders as its own element — a list item, a caption, a label.
  // Nothing precedes it, so an opening anaphor points at nothing.
  //
  // The regression: methodist-asian-outreach shipped opening with 該院 ("said
  // hospital") in a standalone <li>. Caught in review, not by a test.
  it('opens no standalone string with a bare anaphor', () => {
    const anaphors = ['該', '此', '其', '這', '那']
    // Lexicalized openers. 其他 is the word "other", not a reference to
    // anything — 其他平台 ("Elsewhere") is correct as written.
    const lexicalized = ['其他', '其中', '其餘', '其後', '這些', '這樣', '那些']

    const found = strings
      .filter((s) => s.standalone)
      .filter((s) => anaphors.includes([...s.text][0]))
      .filter((s) => !lexicalized.includes([...s.text].slice(0, 2).join('')))
      .map((s) => `${s.where}: opens with '${[...s.text][0]}' — "${s.text}"`)

    expect(found, found.join('\n  ')).toEqual([])
  })

  // Mainland forms that a Taiwan reader reads as a different register. Read
  // from EVERY rendered Chinese string (facts, ui, story, archive, media,
  // timeline) plus the archive credits, not from the Story alone: before
  // 2026-11-30 only story.test.ts looked, so a 醫生 in a fact or a UI label
  // would have shipped. 醫師 is the Taiwan title for a physician; 聯絡 for
  // "contact"; 資訊 for "information".
  it('uses no mainland 醫生 / 聯繫 / 信息 in any rendered Chinese string', () => {
    const banned: Array<[string, string]> = [
      ['醫生', '醫師'],
      ['聯繫', '聯絡'],
      ['信息', '資訊'],
    ]
    const credits = archive.flatMap((i) => (i.credit ? [{ where: `archive '${i.id}' credit`, text: i.credit.zhHant }] : []))
    const found = [...strings, ...credits].flatMap(({ where, text }) =>
      banned.filter(([bad]) => text.includes(bad)).map(([bad, good]) => `${where}: '${bad}' should be '${good}'`)
    )
    expect(found, found.join('\n  ')).toEqual([])
  })

  // Owner, 2026-12-07: Chinese pages name the association 亞凱迪亞華人協會,
  // the form its own 2026 gala flyer prints, not the English name. A photo
  // caption that transcribes a banner keeps the banner's own words (the
  // 1980s 華人聯誼會 banner), so the check is on the English name only.
  it('names the Arcadia Chinese Association 亞凱迪亞華人協會 in rendered Chinese', () => {
    const english = strings.filter(({ text }) => text.includes('Arcadia Chinese Association'))
    expect(english.map((s) => s.where), 'English name in Chinese copy').toEqual([])
    const named = strings.filter(({ text }) => text.includes('亞凱迪亞華人協會'))
    // fact x3 (founded, president, gala), archive x2, story x2, ui x1
    expect(named.length, named.map((s) => s.where).join('\n')).toBeGreaterThanOrEqual(8)
    expect(ui['zh-hant'].acaName).toBe('亞凱迪亞華人協會')
  })
})
