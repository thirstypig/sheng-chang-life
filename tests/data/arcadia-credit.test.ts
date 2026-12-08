import { describe, expect, it } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { archive } from '../../src/data/archive'
import { shareDescription, shareText } from '../../src/data/photo-links'

// Arcadia History Collection. The owner has permission for exactly three
// photographs, on the condition that the library is credited. These strings
// match shengchangmd.com PR #102 (open, not yet merged, when this was written).
const CREDIT = {
  en: 'Courtesy of the Arcadia Public Library, Arcadia History Collection',
  zhHant: '照片由 Arcadia 公共圖書館提供（Arcadia History Collection）',
}

const PERMITTED = [
  'library-groundbreaking.jpg',
  'city-council-chambers-1.jpg',
  'city-council-chambers-2.jpg',
]

const byFile = (file: string) => archive.find((i) => i.asset === `/archive/${file}`)

describe('Arcadia History Collection credit', () => {
  it.each(PERMITTED)('%s carries the library credit in both locales, exactly', (file) => {
    const item = byFile(file)
    expect(item, `${file} is not in the archive`).toBeTruthy()
    expect(item!.credit?.en).toBe(CREDIT.en)
    expect(item!.credit?.zhHant).toBe(CREDIT.zhHant)
  })

  it('no other item carries a credit', () => {
    // A credit on a photograph that is not from the collection would claim a
    // provenance it does not have; a credit missing from one that is would
    // break the condition of the permission.
    const credited = archive.filter((i) => i.credit).map((i) => i.asset?.split('/').pop())
    expect(credited.sort()).toEqual([...PERMITTED].sort())
  })

  it('the archive component renders the credit under the caption and the lightbox shows it', () => {
    const component = readFileSync('src/components/Archive.astro', 'utf8')
    expect(component).toMatch(/item\.credit/)
    expect(component).toMatch(/class="[^"]*archive-credit/)
    expect(component).toMatch(/class="[^"]*lb-credit/)
  })

  it('the recognition pages render the archive for the recognition category', () => {
    for (const page of ['src/pages/recognition.astro', 'src/pages/zh-hant/recognition.astro']) {
      const source = readFileSync(page, 'utf8')
      expect(source, page).toMatch(/<Archive[^>]*category="recognition"/)
    }
  })
})

describe('the recognition archive', () => {
  const recognition = archive.filter((i) => i.category === 'recognition')

  // The 22 that moved from the practice site keep its order. Photographs added
  // here later carry `added`, sit wherever the curation puts them, and are
  // outside this list (the credit checks below still cover every item).
  it('holds the 22 practice-site photographs, in the practice site order', () => {
    const moved = recognition.filter((i) => !i.added)
    expect(moved.map((i) => i.asset?.split('/').pop())).toEqual([
      'banquet-speech-1987.jpg',
      'la-county-commendation-1988.jpg',
      'speech-arcadia-new-year.jpg',
      'city-council-chambers-1.jpg',
      'city-council-chambers-2.jpg',
      'library-groundbreaking.jpg',
      'police-hq-groundbreaking.jpg',
      'congressional-proclamation-1988.jpg',
      'certificate-of-commendation-1988.jpg',
      'speech-ntu-alumni.jpg',
      'alumni-certificate-2005.jpg',
      'welcome-delegation.jpg',
      'plaque-presentation-1989.jpg',
      'culture-symposium.jpg',
      'press-clipping-culture-center.jpg',
      'press-clipping-doctor-helps-immigrants.jpg',
      'press-clipping-aauw.jpg',
      'welcome-delegation-forestry-1998.jpg',
      'chamber-commerce-council-1998.jpg',
      'chamber-commerce-mayor-2003.jpg',
      'chamber-commerce-council-2004.jpg',
      'mayor-gavel-plaque-2003.jpg',
    ])
  })

  it('never links a search-results URL for the Arcadia archive, anywhere in src/', () => {
    const files: string[] = []
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name)
        if (entry.isDirectory()) walk(full)
        else if (/\.(ts|astro|md|mjs|js|json)$/.test(entry.name)) files.push(full)
      }
    }
    walk('src')
    expect(files.length).toBeGreaterThan(10)
    for (const file of files) {
      const links = readFileSync(file, 'utf8').match(/arcadiahistory\.andornot\.net[^'"\s)]*/g) ?? []
      for (const link of links) expect(link, `${file}: ${link}`).toMatch(/\/permalink\//)
    }
  })
})

// The share pages (/photo/<id>/) put the photograph in og:image, so a card in
// LINE or Facebook shows the Arcadia photo. The credit is the condition of the
// permission, so it must travel with the card: in the page's description and
// in the text the Share button sends.
describe('share pages carry the credit', () => {
  const credited = archive.filter((i) => i.credit)

  it.each(['en', 'zh-hant'] as const)('description and share text contain the exact credit (%s)', (locale) => {
    expect(credited).toHaveLength(3)
    for (const item of credited) {
      const credit = locale === 'en' ? item.credit!.en : item.credit!.zhHant
      expect(shareDescription(locale, item), `${item.id} description`).toContain(credit)
      expect(shareText(locale, item), `${item.id} share text`).toContain(credit)
    }
  })

  it('an item without a credit gets none', () => {
    const plain = archive.find((i) => !i.credit)!
    expect(shareDescription('en', plain)).not.toMatch(/Courtesy/)
    expect(shareText('en', plain)).not.toMatch(/Courtesy/)
  })

  it('the share page feeds that description to og:description and twitter:description, and shows the credit', () => {
    const page = readFileSync('src/components/PhotoForward.astro', 'utf8')
    expect(page).toMatch(/shareDescription\(/)
    expect(page).toMatch(/og:description" content=\{description\}/)
    expect(page).toMatch(/twitter:description" content=\{description\}/)
    expect(page).toMatch(/item\.credit/)
  })

  it('the lightbox sends the credit with the share text', () => {
    const component = readFileSync('src/components/Archive.astro', 'utf8')
    expect(component).toMatch(/credit\.textContent/)
    expect(component).toMatch(/dataset\.shareText = shareBody/)
    expect(component.slice(component.indexOf('const shareBody'), component.indexOf('shareUrl = '))).toMatch(/credit/)
  })
})
