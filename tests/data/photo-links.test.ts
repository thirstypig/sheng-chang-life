import { describe, expect, it } from 'vitest'
import { archive, type ArchiveItem } from '../../src/data/archive'
import { photoHomePath, photoShareBase, photoSharePath, sharedItems } from '../../src/data/photo-links'

// A shared photo link must be a real path, not /page#id: messaging apps drop
// the fragment when building a preview, so every photo previewed as the same
// generic site card. /photo/<id> pages carry that photo's own preview.

// Synthetic fixtures: the life site's archive starts empty (Task 5 fills it).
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

  it('forwards every category to the family page while no category has a page of its own', () => {
    for (const category of ['family', 'community', 'travel'] as const) {
      expect(photoHomePath('en', fixture('a', category))).toBe('/family')
      expect(photoHomePath('zh-hant', fixture('a', category))).toBe('/zh-hant/family')
    }
  })

  it('covers every published item and nothing without an image', () => {
    expect(sharedItems.length).toBe(archive.filter((i) => i.asset).length)
    expect(sharedItems.every((i) => i.asset)).toBe(true)
  })
})
