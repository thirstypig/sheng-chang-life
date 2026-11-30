import { describe, expect, it } from 'vitest'
import {
  archive,
  archiveCategoryOrder,
  archivePageCategories,
  buildArchiveSections,
  type ArchiveItem,
} from '../../src/data/archive'

// Minimal fixtures let these tests assert on the grouping *behavior* —
// category order, decade dedup/sort, empty-category exclusion — without
// depending on the real archive's current content, which changes often.
const item = (overrides: Partial<ArchiveItem>): ArchiveItem => ({
  id: 'x',
  kind: 'photo',
  category: 'family',
  decade: 1980,
  en: 'en',
  zhHant: 'zh',
  ...overrides,
})

describe('buildArchiveSections', () => {
  it('groups items under their category', () => {
    const sections = buildArchiveSections([
      item({ id: 'a', category: 'family' }),
      item({ id: 'c', category: 'family' }),
    ])

    expect(sections.map((s) => s.category)).toEqual(['family'])
    expect(sections[0].items.map((i) => i.id)).toEqual(['a', 'c'])
  })

  it('leaves out a category that has a page of its own, so recognition is not shown twice', () => {
    const sections = buildArchiveSections([
      item({ id: 'a', category: 'family' }),
      item({ id: 'r', category: 'recognition' }),
    ])

    expect(sections.map((s) => s.category)).toEqual(['family'])
    expect(archivePageCategories).not.toContain('recognition')
  })

  it('excludes categories with zero items rather than rendering an empty section', () => {
    expect(buildArchiveSections([])).toEqual([])
  })

  it('keeps an undated item in its section without inventing a decade for it', () => {
    const sections = buildArchiveSections([
      item({ id: 'a', category: 'family', decade: undefined }),
      item({ id: 'b', category: 'family', decade: 1990 }),
    ])

    expect(sections[0].items.map((i) => i.id)).toEqual(['a', 'b'])
    expect(sections[0].decades).toEqual([1990])
  })

  it('orders sections by archivePageCategories, not by input or insertion order', () => {
    // Deliberately fed in reverse-of-canonical order. With one page category
    // this is a single section; it keeps its force if a second one is added.
    const reversed = [...archivePageCategories].reverse()
    const items = reversed.map((category, i) => item({ id: `i${i}`, category }))

    const sections = buildArchiveSections(items)

    expect(sections.map((s) => s.category)).toEqual(
      archivePageCategories.filter((c) => reversed.includes(c))
    )
  })

  it('deduplicates and sorts decades within a section, oldest first', () => {
    const sections = buildArchiveSections([
      item({ id: 'a', category: 'family', decade: 2000 }),
      item({ id: 'b', category: 'family', decade: 1970 }),
      item({ id: 'c', category: 'family', decade: 2000 }), // duplicate decade
      item({ id: 'd', category: 'family', decade: 1990 }),
    ])

    expect(sections[0].decades).toEqual([1970, 1990, 2000])
  })

  it('every archive-page item appears in exactly one section, under its own category', () => {
    const sections = buildArchiveSections()
    const seen = new Map<string, string>()

    for (const section of sections) {
      for (const it of section.items) {
        expect(seen.has(it.id), `'${it.id}' appeared in more than one section`).toBe(false)
        seen.set(it.id, section.category)
        expect(it.category).toBe(section.category)
      }
    }

    const pageItems = archive.filter((i) => archivePageCategories.includes(i.category))
    expect(seen.size).toBe(pageItems.length)
  })

  it('page categories are a subset of archiveCategoryOrder, so the local admin editor lists them all', () => {
    for (const c of archivePageCategories) expect(archiveCategoryOrder).toContain(c)
  })

  it('defaults to the real archive when called with no argument', () => {
    expect(buildArchiveSections()).toEqual(buildArchiveSections(archive))
  })
})
