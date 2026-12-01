import { expect, it } from 'vitest'
import { existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { DIST, describeBuilt, htmlFiles, read, rel } from './dist'
import { FAMILY_PUBLIC } from '../../src/data/flags'
import { archive } from '../../src/data/archive'
import { sharedItems } from '../../src/data/photo-links'

// tests/routes/family-gate.test.ts proves each gate in SOURCE. This proves the
// BUILT OUTPUT agrees, which is the thing a visitor or crawler actually gets:
// a gate read from the wrong constant, or an Astro change that stops honoring
// it, passes every source test and still leaks. Skipped without dist/ unless
// REQUIRE_DIST=1 (see ./dist.ts).

describeBuilt('the built site keeps the family gallery gated', () => {
  it.skipIf(FAMILY_PUBLIC)('family pages exist and carry noindex in both locales', () => {
    for (const p of ['family/index.html', 'zh-hant/family/index.html']) {
      const file = join(DIST, p)
      expect(existsSync(file), p).toBe(true)
      expect(read(file), p).toMatch(/<meta name="robots" content="noindex, nofollow"/)
    }
  })

  it.skipIf(FAMILY_PUBLIC)('no sitemap file lists /family', () => {
    const sitemaps = readdirSync(DIST).filter((f) => /^sitemap.*\.xml$/.test(f))
    expect(sitemaps.length, 'no sitemap built').toBeGreaterThan(0)
    for (const f of sitemaps) expect(read(join(DIST, f)), f).not.toMatch(/\/family/)
  })

  it.skipIf(FAMILY_PUBLIC)('no other page links to /family or /zh-hant/family', () => {
    const offenders: string[] = []
    for (const file of htmlFiles()) {
      const where = rel(file)
      if (where === 'family/index.html' || where === 'zh-hant/family/index.html') continue
      for (const m of read(file).matchAll(/<a\b[^>]*\shref="([^"]*)"/g)) {
        if (/^(\/zh-hant)?\/family(\/|#|\?|$)/.test(m[1]!)) offenders.push(`${where} -> ${m[1]}`)
      }
    }
    expect(offenders, offenders.join('\n')).toEqual([])
  })

  it('share pages exist for exactly the ungated shareable items, in both locales', () => {
    const expected = sharedItems.map((i) => i.id).sort()
    expect(expected.length).toBeGreaterThan(0)
    for (const dir of ['photo', 'zh-hant/photo']) {
      const full = join(DIST, dir)
      const built = existsSync(full)
        ? readdirSync(full, { withFileTypes: true })
            .filter((e) => e.isDirectory())
            .map((e) => e.name)
            .sort()
        : []
      expect(built, dir).toEqual(expected)
    }
  })

  it('no built share page names a gated (family) item', () => {
    const familyIds = new Set(archive.filter((i) => i.category === 'family').map((i) => i.id))
    expect(familyIds.size).toBeGreaterThan(0)
    for (const dir of ['photo', 'zh-hant/photo']) {
      const full = join(DIST, dir)
      if (!existsSync(full)) continue
      for (const e of readdirSync(full)) expect(familyIds.has(e), `${dir}/${e}`).toBe(false)
    }
  })
})
