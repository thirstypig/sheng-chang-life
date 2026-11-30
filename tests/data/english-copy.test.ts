import { describe, expect, it } from 'vitest'
import { renderableFacts } from '../../src/data/facts'
import { archive } from '../../src/data/archive'
import { mediaAccounts } from '../../src/data/media'
import { timeline } from '../../src/data/timeline'
import { readFileSync } from 'node:fs'
import { ui } from '../../src/i18n/ui'

// This site is published by Dr. Chang's family for readers in California. The
// English is American.
//
// It was not. A sweep on 2026-08-10 found 78 British spellings across 29
// files, six of them in copy a visitor actually reads — "extracurricular
// programmes", "the City of Arcadia twice honoured the garden", "School
// programmes and yearbooks", and the marks notice naming "the organisations
// the organization served". The garden was honored by an American city on an
// American certificate.
//
// Sibling of chinese-copy.test.ts, same shape: rendered fields only. Comments
// and notes are prose for maintainers and are swept separately by hand;
// scripts/verify-no-notes.mjs (postbuild) keeps them out of the built site.
//
// If a press-clippings data module is ever added, do NOT collect its titles
// or outlets: a headline as published is a quotation, and an outlet is a
// proper noun. Americanizing them would alter a published headline. (Todo 010.)
//
// BRITISH below is a list of known British-only forms, not a rule: it catches
// what a sweep found plus their inflections, and a word not on it passes. A
// pattern arm (any -our / -ise word minus an allowlist) was considered and not
// added; it would raise false positives on names for a prospective gain.

type Str = { source: string; where: string; text: string }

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

function renderedEnglish(): Str[] {
  const out: Str[] = []
  const add = (source: string, where: string, text?: string) => {
    if (text) out.push({ source, where, text })
  }

  for (const f of renderableFacts) add('fact', `fact '${f.id}'`, f.en)
  for (const i of archive) {
    add('archive', `archive '${i.id}'`, i.en)
    add('archive', `archive '${i.id}' needs`, i.needs?.en)
    add('archive', `archive '${i.id}' caption`, i.caption?.en)
  }
  for (const a of mediaAccounts) add('media', `media '${a.id}'`, a.en)
  for (const e of timeline) {
    add('timeline', `timeline '${e.id}' year`, e.yearDisplay?.en)
  }
  // The Story is per-locale Markdown (src/content/story), one string per
  // paragraph, frontmatter dropped.
  const story = readFileSync('src/content/story/en.md', 'utf8').replace(/^---[\s\S]*?---/, '')
  story
    .split(/\n\s*\n/)
    .map((p) => p.replace(/<[^>]+>/g, '').replace(/\s*\n\s*/g, ' ').trim())
    .filter(Boolean)
    .forEach((p, n) => add('story', `story '${n + 1}'`, p))
  for (const [key, value] of Object.entries(ui.en)) {
    if (typeof value === 'string') add('ui', `ui '${key}'`, value)
  }

  return out
}

const strings = renderedEnglish()

/** Han ideographs only — deliberately NOT shared with chinese-copy.test.ts or
 *  tests/fonts/coverage.test.ts, which define their own. The three exist for
 *  different reasons and must be able to fail independently; a shared helper
 *  would let one wrong edit void all three at once, which is the exact failure
 *  this file guards against. The font one is intentionally wider (it includes
 *  full-width punctuation, because it is about glyph coverage). */
const isCjk = (ch: string) => {
  const cp = ch.codePointAt(0)!
  return (cp >= 0x3400 && cp <= 0x4dbf) || (cp >= 0x4e00 && cp <= 0x9fff)
}

/** British form → American form. British-only spellings: nothing here is
 *  ambiguous, and nothing here is also a correct American word. `practise`
 *  is included because American English uses `practice` for both noun and
 *  verb; `advertise`, `exercise` and `supervise` are identical in both and
 *  are deliberately absent. */
const BRITISH: Record<string, string> = {
  honour: 'honor', honours: 'honors', honoured: 'honored', honouring: 'honoring',
  colour: 'color', colours: 'colors', coloured: 'colored',
  favour: 'favor', favours: 'favors', favourite: 'favorite',
  behaviour: 'behavior', neighbour: 'neighbor', neighbours: 'neighbors',
  labour: 'labor', humour: 'humor', misdemeanour: 'misdemeanor',
  organise: 'organize', organised: 'organized', organisation: 'organization',
  organisations: 'organizations', organisational: 'organizational',
  organiser: 'organizer', organisers: 'organizers', organising: 'organizing',
  recognise: 'recognize', recognised: 'recognized', recognising: 'recognizing',
  realise: 'realize', realised: 'realized',
  normalise: 'normalize', normalised: 'normalized', normalises: 'normalizes',
  authorise: 'authorize', authorised: 'authorized', authorisation: 'authorization',
  unauthorised: 'unauthorized', anglicised: 'anglicized',
  characterise: 'characterize', characterises: 'characterizes',
  summarise: 'summarize', summarised: 'summarized', optimisation: 'optimization',
  specialise: 'specialize', specialised: 'specialized', serialised: 'serialized',
  practise: 'practice', practises: 'practices', practising: 'practicing',
  programme: 'program', programmes: 'programs',
  artefact: 'artifact', artefacts: 'artifacts',
  labelled: 'labeled', labelling: 'labeling', mislabelled: 'mislabeled',
  travelled: 'traveled', travelling: 'traveling', cancelled: 'canceled',
  marvellous: 'marvelous', jewellery: 'jewelry', counsellor: 'counselor',
  centre: 'center', centres: 'centers', theatre: 'theater', metre: 'meter',
  fibre: 'fiber', litre: 'liter',
  defence: 'defense', offence: 'offense', licence: 'license',
  grey: 'gray', enrol: 'enroll', enrolment: 'enrollment', fulfil: 'fulfill',
  instalment: 'installment', skilful: 'skillful', judgement: 'judgment',
  whilst: 'while', amongst: 'among', learnt: 'learned', spelt: 'spelled',
  storey: 'story', kerb: 'curb', tyre: 'tire', aluminium: 'aluminum',
  sceptical: 'skeptical', moustache: 'mustache', catalogue: 'catalog',
  speciality: 'specialty', orientated: 'oriented', ageing: 'aging',
  // Added 2026-11-08 (minmeychang todo 010): inflections of stems already listed, and
  // whole classes the 2026-08 sweep never met. `towards` is deliberately
  // absent — it is correct, common American usage, not a British form.
  favoured: 'favored', honourable: 'honorable', colourful: 'colorful',
  neighbouring: 'neighboring', neighbourhood: 'neighborhood',
  organises: 'organizes', recognises: 'recognizes', realisation: 'realization',
  theatres: 'theaters', metres: 'meters', licences: 'licenses',
  storeys: 'stories', travellers: 'travelers', traveller: 'traveler',
  counsellors: 'counselors', counselling: 'counseling',
  analyse: 'analyze', analysed: 'analyzed', apologise: 'apologize',
  emphasise: 'emphasize', emphasised: 'emphasized', criticise: 'criticize',
  utilise: 'utilize', cheque: 'check', manoeuvre: 'maneuver',
  draught: 'draft', paediatric: 'pediatric', paediatrician: 'pediatrician',
}

const PATTERN = new RegExp(`\\b(${Object.keys(BRITISH).join('|')})\\b`, 'gi')

describe('American English copy', () => {
  // Guards the guard, per source. A total-count floor is not enough — proved
  // in chinese-copy.test.ts, where a floor of 40 survived the collector being
  // rewired to the wrong locale.
  //
  // The floor must be on ENGLISH strings, not on strings. The first version of
  // this file counted `length > 0` per source, which any string satisfies —
  // including a Chinese one. Sabotage, 2026-08-20: pointing the facts reader
  // at `.zhHant` passed 2/2, silently removing every rendered fact from the
  // spelling sweep. Only `ui` was anchored. Seven of eight sources were
  // unguarded while README claimed otherwise.
  //
  // Some English strings legitimately contain CJK — the meta descriptions
  // carry 張勝雄 — so the test is "has Latin and no CJK", per string.
  it('actually collected the rendered English, from every source', () => {
    expect(strings.length).toBeGreaterThan(20)
    for (const source of SOURCES.filter((src) => HAS_DATA[src])) {
      const english = strings.filter(
        (s) => s.source === source && /[A-Za-z]/.test(s.text) && ![...s.text].some(isCjk)
      )
      expect(
        english.length,
        `no English collected from '${source}' — that reader is pointed at the wrong field`
      ).toBeGreaterThan(0)
    }

    // Per reader — the finer floor; see READERS.
    const collected = new Set(strings.map((s) => readerOf(s.where)))
    for (const reader of collected) {
      expect(READERS as readonly string[], `reader '${reader}' is not in READERS — add it`).toContain(reader)
    }
    for (const reader of READERS.filter(readerHasData)) {
      const hits = strings.filter((s) => readerOf(s.where) === reader && /[A-Za-z]/.test(s.text) && ![...s.text].some(isCjk))
      expect(
        hits.length,
        `no English collected by the '${reader}' reader — it was dropped or points at the wrong field`
      ).toBeGreaterThan(0)
    }
    // Anchor: swapping ui.en for ui['zh-hant'] would leave the counts intact.
    expect(
      strings.find((s) => s.where === "ui 'siteName'")?.text,
      'the English site name is wrong — the locale key is probably swapped'
    ).toBe('Sheng Chang')
  })

  it('uses American spelling in every rendered string', () => {
    const found: string[] = []
    for (const { where, text } of strings) {
      for (const m of text.matchAll(PATTERN)) {
        const british = m[0]
        found.push(
          `${where}: British '${british}' should be '${BRITISH[british.toLowerCase()]}' — "${text}"`
        )
      }
    }
    // The escape hatch, named in the failure itself so the guard never pushes
    // an author into breaking the copy standard (minmeychang todo 010, option A).
    const hint =
      '\n\nIf the flagged word is part of an OFFICIAL NAME ("… Theatre", "… Centre", ' +
      'the surname Grey, an award "Honour") or inside a QUOTATION, it must NOT be ' +
      'Americanized — see the writing-american-english-copy skill. There is no ' +
      'exemption list yet: add one here, keyed by the ' +
      '`where` label above, rather than changing the spelling.'
    expect(found, found.join('\n  ') + (found.length ? hint : '')).toEqual([])
  })
})
