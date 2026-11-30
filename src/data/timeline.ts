// Dated events, ordered oldest first.
//
// `year` is always a number so sorting works. When the real date is imprecise,
// `yearDisplay` overrides what the visitor sees — an arrival date may be known only as
// "the late 1960s", and rendering a false precision like "1968" would be
// exactly the kind of invented fact this project forbids. A test asserts the
// sort key never reaches the page.
//
// Every entry must correspond to a renderable fact. Adding an event here for
// an unverified claim would bypass the provenance gate; the test in
// tests/data/timeline.test.ts fails if you do.

export type TimelineEvent = {
  id: string
  year: number
  yearDisplay?: { en: string; zhHant: string }
  en: string
  zhHant: string
  /** id of the backing fact in facts.ts */
  factId?: string
}

export const timeline: TimelineEvent[] = []

export const timelineByYear = [...timeline].sort((a, b) => a.year - b.year)
