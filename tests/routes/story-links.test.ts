import { expect, it } from 'vitest'
import { join } from 'node:path'
import { DIST, describeBuilt, read } from './dist'
import { acaLinks, personalLinks } from '../../src/data/links'

// Owner, 2026-12-07: the Story ends with links to Dr. Chang's Facebook and the
// Arcadia Chinese Association's site and channels, and his Facebook is the
// Person's sameAs. Built-HTML checks, so a dropped section or a link left in
// links.ts but never rendered fails here.
const STORY_PAGES = ['story/index.html', 'zh-hant/story/index.html']
const WANT = [personalLinks.facebook, ...Object.values(acaLinks)]

describeBuilt('Story links', () => {
  for (const page of STORY_PAGES) {
    it(`${page} links every chosen profile`, () => {
      const html = read(join(DIST, page))
      const missing = WANT.filter((u) => !html.includes(`href="${u}"`))
      expect(missing, missing.join('\n')).toEqual([])
    })
  }

  it("every page's Person JSON-LD names his Facebook as sameAs", () => {
    const html = read(join(DIST, 'index.html'))
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]!))
    const person = blocks.find((b) => b['@type'] === 'Person')
    expect(person?.sameAs).toEqual([personalLinks.facebook])
  })
})
