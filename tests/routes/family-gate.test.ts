import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { FAMILY_PUBLIC, isGatedRoute } from '../../src/data/flags'
import { allRoutes, routes, readingOrder, routePath, visibleRoutes } from '../../src/i18n/routes'
import { sitemapFilter } from '../../src/data/sitemap-filter'
import { archive, type ArchiveItem } from '../../src/data/archive'
import { sharePathParams, sharedItems, isShareable } from '../../src/data/photo-links'
import { ui } from '../../src/i18n/ui'

// The family gallery exists but must stay unreachable until the privacy review
// of the people pictured (Task 11). ONE constant, FAMILY_PUBLIC in
// src/data/flags.ts, is the switch; every gate below reads it. The tests that
// say "while false" hold the shipped state; the "when true" ones prove that
// flipping the constant (and nothing else) opens each gate.

const read = (p: string) => readFileSync(p, 'utf8')
const SITE = 'https://life.shengchangmd.com'

const fixture = (id: string, category: ArchiveItem['category']): ArchiveItem => ({
  id,
  kind: 'photo',
  category,
  en: id,
  zhHant: id,
  asset: `/archive/${id}.jpg`,
})

describe('FAMILY_PUBLIC', () => {
  it('ships false', () => {
    expect(FAMILY_PUBLIC).toBe(false)
  })
})

describe('the family page carries noindex', () => {
  it('is gated while the flag is false, regardless of ALLOW_INDEXING', () => {
    expect(isGatedRoute('family')).toBe(true)
    expect(isGatedRoute('story')).toBe(false)
    expect(isGatedRoute('family', true)).toBe(false)
  })

  it('Base.astro forces noindex for a gated route and is not overridden by indexing', () => {
    const base = read('src/layouts/Base.astro')
    expect(base).toMatch(/isGatedRoute\(current\)/)
    expect(base).toMatch(/const indexable = allowIndexing && reviewed\[locale\] && !gated/)
  })

  it('both family pages are the real gallery on the family route', () => {
    for (const file of ['src/pages/family.astro', 'src/pages/zh-hant/family.astro']) {
      const src = read(file)
      expect(src, file).toMatch(/current="family"/)
      expect(src, file).toMatch(/<Archive[^>]*category="family"/)
    }
  })
})

describe('family is absent from the nav', () => {
  it('is not in routes, the reading order, or either locale of the top bar', () => {
    expect(routes.map((r) => r.id)).not.toContain('family')
    expect(readingOrder.map((r) => r.id)).not.toContain('family')
    expect(visibleRoutes(false).map((r) => r.id)).not.toContain('family')
  })

  it('returns when the flag is true', () => {
    expect(visibleRoutes(true).map((r) => r.id)).toContain('family')
  })

  it('still resolves a path for the family route, so its own page can build', () => {
    expect(allRoutes.map((r) => r.id)).toContain('family')
    expect(routePath('en', 'family')).toBe('/family')
    expect(routePath('zh-hant', 'family')).toBe('/zh-hant/family')
  })
})

describe('the sitemap filter excludes /family', () => {
  // These cases are about the family flag, not review state, so they pin both
  // locales as reviewed rather than depend on ui.ts's current value.
  const BOTH_REVIEWED = { en: true, 'zh-hant': true } as const

  it('drops both locales while the flag is false', () => {
    expect(sitemapFilter(`${SITE}/family/`)).toBe(false)
    expect(sitemapFilter(`${SITE}/zh-hant/family/`)).toBe(false)
    expect(sitemapFilter(`${SITE}/family`)).toBe(false)
  })

  it('keeps ordinary pages and still drops share pages and the og card', () => {
    expect(sitemapFilter(`${SITE}/recognition/`)).toBe(true)
    expect(sitemapFilter(`${SITE}/zh-hant/story/`, false, BOTH_REVIEWED)).toBe(true)
    expect(sitemapFilter(`${SITE}/photo/x/`)).toBe(false)
    expect(sitemapFilter(`${SITE}/og-card/`)).toBe(false)
  })

  it('lists the family pages once the flag is true', () => {
    expect(sitemapFilter(`${SITE}/family/`, true)).toBe(true)
    expect(sitemapFilter(`${SITE}/zh-hant/family/`, true, BOTH_REVIEWED)).toBe(true)
  })

  // zh-hant is unreviewed (src/i18n/ui.ts), so Base.astro makes its pages
  // noindex; the sitemap must not list them while that holds.
  it('drops an unreviewed locale', () => {
    expect(sitemapFilter(`${SITE}/zh-hant/story/`, false, { en: true, 'zh-hant': false })).toBe(false)
    expect(sitemapFilter(`${SITE}/zh-hant/`, false, { en: true, 'zh-hant': false })).toBe(false)
    expect(sitemapFilter(`${SITE}/story/`, false, { en: true, 'zh-hant': false })).toBe(true)
  })

  it('is the filter astro.config.mjs actually uses', () => {
    expect(read('astro.config.mjs')).toMatch(/filter:\s*\(page\)\s*=>\s*sitemapFilter\(page\)|filter:\s*sitemapFilter/)
  })
})

describe('no share page for family items while FAMILY_PUBLIC is false', () => {
  const mixed = [fixture('r1', 'recognition'), fixture('f1', 'family'), fixture('f2', 'family')]

  it('getStaticPaths output contains no family ids', () => {
    const ids = sharePathParams(mixed).map((p) => p.params.id)
    expect(ids).toEqual(['r1'])
  })

  it('the real archive has family items, and none reach the share pages', () => {
    const family = archive.filter((i) => i.category === 'family')
    expect(family.length).toBeGreaterThan(0)
    const ids = new Set(sharePathParams().map((p) => p.params.id))
    for (const item of family) expect(ids.has(item.id), item.id).toBe(false)
    expect(sharedItems.some((i) => i.category === 'family')).toBe(false)
    // recognition share pages must keep building
    expect(ids.size).toBe(archive.filter((i) => i.category === 'recognition' && i.asset).length)
  })

  it('family items build share pages once the flag is true', () => {
    expect(sharePathParams(mixed, true).map((p) => p.params.id)).toEqual(['r1', 'f1', 'f2'])
    expect(isShareable(fixture('f1', 'family'))).toBe(false)
    expect(isShareable(fixture('f1', 'family'), true)).toBe(true)
  })
})

describe('the lightbox offers no share URL for family items while the flag is false', () => {
  const archiveAstro = read('src/components/Archive.astro')

  it('marks unshareable tiles from the same predicate the share pages use', () => {
    expect(archiveAstro).toMatch(/isShareable/)
    expect(archiveAstro).toMatch(/data-share-off/)
  })

  it('show() hides the Share button and sends no URL for such a tile', () => {
    expect(archiveAstro).toMatch(/dataset\.shareOff/)
    expect(archiveAstro).toMatch(/shareWrap\.hidden/)
  })
})

describe('family photo labels', () => {
  const family = archive.filter((i) => i.category === 'family')

  it('are the neutral frame from ui.ts and a number: no names, places or dates', () => {
    family.forEach((item, i) => {
      const n = String(i + 1)
      expect(item.en).toBe(ui.en.familyPhotoLabel.replace('{n}', n))
      expect(item.zhHant).toBe(ui['zh-hant'].familyPhotoLabel.replace('{n}', n))
      expect(item.caption, item.id).toBeUndefined()
      expect(item.decade, item.id).toBeUndefined()
      expect(item.credit, item.id).toBeUndefined()
    })
  })
})
