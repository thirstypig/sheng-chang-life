// Headline figures on the home page.
//
// Each figure names a fact in facts.ts. The large value must be printed by that
// fact in the same locale, and the label beneath it is the fact's own text, so
// a figure can never say more than its source (tests/data/figures.test.ts).

export type Figure = {
  id: string
  /** id of the backing fact in facts.ts; its text is the label */
  factId: string
  /** The large display value, copied from the fact's own text per locale. */
  value: { en: string; zhHant: string }
}

export const figures: Figure[] = [
  { id: 'aca', factId: 'aca-founded-1982', value: { en: '1982', zhHant: '1982' } },
  {
    id: 'council',
    factId: 'first-chinese-american-council',
    value: { en: '1994', zhHant: '1994' },
  },
  {
    id: 'mayor',
    factId: 'first-chinese-american-mayor',
    value: { en: '2003', zhHant: '2003' },
  },
]
