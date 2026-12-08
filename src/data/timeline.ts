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

import { acaGalaPost } from './links'

export type TimelineEvent = {
  id: string
  year: number
  yearDisplay?: { en: string; zhHant: string }
  /** id of the backing fact in facts.ts; its text is what renders */
  factId: string
  /** Optional link on words the fact already says (`text` must occur in the
   *  fact in each locale; tests/data/timeline.test.ts). Adds no copy. */
  link?: { text: { en: string; zhHant: string }; href: string }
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
  {
    id: 'aca-honored',
    year: 2026,
    factId: 'aca-honored-2026',
    link: { text: { en: '44th annual gala', zhHant: '第 44 屆年度晚會' }, href: acaGalaPost },
  },
]

export const timelineByYear = [...timeline].sort((a, b) => a.year - b.year)

/** Problems with `yearDisplay` overrides: each locale's display string must
 *  appear in that locale's fact text, or it states a date the fact does not.
 *  A missing fact is a problem too, so the check cannot pass vacuously. */
export function yearDisplayProblems(
  events: TimelineEvent[],
  factText: (id: string) => { en: string; zhHant: string } | undefined,
): string[] {
  const out: string[] = []
  for (const e of events) {
    if (!e.yearDisplay) continue
    const f = factText(e.factId)
    if (!f) {
      out.push(`event '${e.id}': fact '${e.factId}' not found`)
      continue
    }
    if (!f.en.includes(e.yearDisplay.en)) out.push(`event '${e.id}': en yearDisplay "${e.yearDisplay.en}" is not in its fact`)
    if (!f.zhHant.includes(e.yearDisplay.zhHant)) {
      out.push(`event '${e.id}': zhHant yearDisplay "${e.yearDisplay.zhHant}" is not in its fact`)
    }
  }
  return out
}
