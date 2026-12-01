import { expect, it } from 'vitest'
import { describeBuilt, htmlFiles, read, rel } from './dist'

// The Arcadia History Collection's search results also index a 2003
// accusation and a dismissed 1994 suit, with no recorded outcome. Only
// individual item permalinks may ever be linked. The SOURCE scan lives in
// tests/data/arcadia-credit.test.ts ("never links a search-results URL ...
// anywhere in src/"); this is the BUILT-HTML variant, which also catches a
// link assembled at build time from parts no source scan can see.

const PERMALINK = /^https:\/\/arcadiahistory\.andornot\.net\/en\/permalink\/[a-z]+\d+$/

describeBuilt('no arcadiahistory link has a query string or search path', () => {
  it('every mention of the archive in the built HTML (href, JSON-LD, text) is a bare item permalink', () => {
    // Not only href="...": a URL in structured data or a data attribute would
    // be read by crawlers all the same. No built page links the archive at
    // all today (the permalinks live in non-rendered `source` fields), so this
    // guards the day one does; the pattern test below is its positive control.
    const bad: string[] = []
    for (const file of htmlFiles()) {
      for (const m of read(file).matchAll(/https?:\/\/arcadiahistory\.andornot\.net[^"'\s<>\\]*/g)) {
        if (!PERMALINK.test(m[0])) bad.push(`${rel(file)}: ${m[0]}`)
      }
    }
    expect(bad, bad.join('\n')).toEqual([])
  })
})

it('the permalink pattern rejects the shapes it exists to refuse', () => {
  const base = 'https://arcadiahistory.andornot.net'
  for (const ok of [`${base}/en/permalink/newspaper31226`, `${base}/en/permalink/photographs1491`]) {
    expect(ok).toMatch(PERMALINK)
  }
  for (const no of [
    `${base}/en/search?q=chang`,
    `${base}/en/permalink/newspaper31226?q=chang`,
    `${base}/en/permalink/newspaper31226/`,
    `${base}/en/results?query=sheng`,
    `${base}/`,
  ]) {
    expect(no).not.toMatch(PERMALINK)
  }
})
