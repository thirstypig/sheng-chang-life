import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { archive } from '../../src/data/archive'

// Arcadia History Collection. The owner has permission for exactly three
// photographs, on the condition that the library is credited. These strings
// are the ones already live on shengchangmd.com (PR #102).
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

  it('holds the 22 photographs, in the practice site order', () => {
    expect(recognition.map((i) => i.asset?.split('/').pop())).toEqual([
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

  it('never links a search-results URL for the Arcadia archive', () => {
    const source = readFileSync('src/data/archive.ts', 'utf8')
    const links = source.match(/arcadiahistory\.andornot\.net[^'"\s]*/g) ?? []
    for (const link of links) expect(link, link).toMatch(/\/permalink\//)
  })
})
