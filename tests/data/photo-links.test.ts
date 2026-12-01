import { describe, expect, it } from 'vitest'
import { archive, type ArchiveItem } from '../../src/data/archive'
import { isGatedCategory } from '../../src/data/flags'
import { photoHomePath, photoShareBase, photoSharePath, sharedItems } from '../../src/data/photo-links'

// A shared photo link must be a real path, not /page#id: messaging apps drop
// the fragment when building a preview, so every photo previewed as the same
// generic site card. /photo/<id> pages carry that photo's own preview.

// Synthetic fixtures, so these hold whatever the real archive contains.
const fixture = (id: string, category: ArchiveItem['category']): ArchiveItem => ({
  id,
  kind: 'photo',
  category,
  decade: 2000,
  en: id,
  zhHant: id,
  asset: `/archive/${id}.jpg`,
})

describe('photo share links', () => {
  it('builds a /photo/<id> path per locale', () => {
    expect(photoSharePath('en', 'example-photo')).toBe('/photo/example-photo/')
    expect(photoSharePath('zh-hant', 'example-photo')).toBe('/zh-hant/photo/example-photo/')
  })

  it('gives the archive viewer the same link the page buttons send', () => {
    // Archive.astro composes base + id + '/' in the browser.
    for (const locale of ['en', 'zh-hant'] as const) {
      expect(photoShareBase(locale) + 'example-photo' + '/').toBe(photoSharePath(locale, 'example-photo'))
    }
  })

  it('forwards a category with a page of its own there, and every other to the family page', () => {
    expect(photoHomePath('en', fixture('a', 'recognition'))).toBe('/recognition')
    expect(photoHomePath('zh-hant', fixture('a', 'recognition'))).toBe('/zh-hant/recognition')
    expect(photoHomePath('en', fixture('a', 'family'))).toBe('/family')
    expect(photoHomePath('zh-hant', fixture('a', 'family'))).toBe('/zh-hant/family')
  })

  // Family items are published (they have an asset) but gated behind
  // FAMILY_PUBLIC, so they get no share page yet; tests/routes/family-gate.test.ts
  // covers that. Changed in Task 7: this used to say "every published item".
  it('covers every published, ungated item and nothing without an image', () => {
    expect(sharedItems.length).toBe(
      archive.filter((i) => i.asset && !isGatedCategory(i.category)).length,
    )
    expect(sharedItems.every((i) => i.asset)).toBe(true)
  })
})
