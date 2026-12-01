import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// Shared layouts and components render on English pages too, so a Chinese
// literal in one ships Chinese to English readers, and a second copy of a
// string that ui.ts already holds. Real instance: Base.astro hardcoded
// apple-mobile-web-app-title as 張勝雄 rather than reading the zh-hant siteName.
// Comments are stripped first; describing a Chinese string is fine.

const DIRS = ['src/layouts', 'src/components']
const CJK = /[㐀-鿿豈-﫿]/

const stripComments = (src: string) =>
  src
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')

describe('shared layouts and components carry no Chinese literal', () => {
  const files = DIRS.flatMap((d) =>
    readdirSync(d).filter((f) => f.endsWith('.astro')).map((f) => join(d, f)),
  )

  it('scans real files', () => {
    expect(files.length).toBeGreaterThan(5)
  })

  it('finds none outside comments', () => {
    const hits = files.filter((f) => CJK.test(stripComments(readFileSync(f, 'utf8'))))
    expect(hits, 'Move the string into src/i18n/ui.ts and read it with getTranslation.').toEqual([])
  })
})
