// Dated events, ordered oldest first.
//
// An entry is a pointer, not a sentence: `factId` names a fact in facts.ts and
// the page renders that fact's own `en` / `zhHant`. Entries never restate fact
// text, so the timeline cannot drift from facts.ts or say anything it does not
// (tests/data/timeline.test.ts).
//
// `year` is the sort key and the visible year. It must be a year the fact
// itself states, in both languages; the test checks that too. When a real date
// is imprecise, `yearDisplay` overrides what the visitor sees rather than
// rendering a false precision.

export type TimelineEvent = {
  id: string
  year: number
  yearDisplay?: { en: string; zhHant: string }
  /** id of the backing fact in facts.ts; its text is what renders */
  factId: string
}

export const timeline: TimelineEvent[] = [
  { id: 'ntu-md', year: 1967, factId: 'ntu-md' },
  { id: 'alabama-residency', year: 1970, factId: 'alabama-residency' },
  { id: 'license', year: 1979, factId: 'license-1979' },
  { id: 'aca-founded', year: 1982, factId: 'aca-founded-1982' },
  { id: 'first-chinese-american-council', year: 1994, factId: 'first-chinese-american-council' },
  { id: 'council-terms', year: 1994, factId: 'council-terms' },
  { id: 'library-groundbreaking', year: 1995, factId: 'library-groundbreaking-1995' },
  { id: 'mayor', year: 2003, factId: 'mayor-2003' },
  { id: 'first-chinese-american-mayor', year: 2003, factId: 'first-chinese-american-mayor' },
  { id: 'historymakers', year: 2026, factId: 'historymakers-2026' },
]

export const timelineByYear = [...timeline].sort((a, b) => a.year - b.year)
