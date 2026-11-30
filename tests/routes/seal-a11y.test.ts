import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { describeBuilt, htmlFiles, read, rel } from './dist'
import { ui } from '../../src/i18n/ui'

// The home hero exposes the seal as role="img" with a label. The footer shows
// it again on every page; left exposed, a screen reader announces "Seal of
// Dr. Sheng Chang" twice on the home page. The footer instance is decoration.

it('NameSeal has a decorative mode that drops the role and the label', () => {
  const src = readFileSync('src/components/NameSeal.astro', 'utf8')
  expect(src).toMatch(/decorative/)
  expect(src).toMatch(/aria-hidden/)
})

it('the footer seal is decorative and the hero seal is not', () => {
  expect(readFileSync('src/layouts/Base.astro', 'utf8')).toMatch(/<NameSeal[^>]*\bdecorative\b/)
  expect(readFileSync('src/components/Home.astro', 'utf8')).not.toMatch(/<NameSeal[^>]*\bdecorative\b/)
})

describeBuilt('the built pages announce the seal at most once', () => {
  const labels = [ui.en['seal.label'], ui['zh-hant']['seal.label']]
  const exposed = (html: string) =>
    labels.reduce((n, l) => n + (html.split(`aria-label="${l}"`).length - 1), 0)

  it('home exposes the seal exactly once; no other page exposes it twice', () => {
    const over: string[] = []
    for (const file of htmlFiles()) {
      const html = read(file)
      if (!/class="[^"]*name-seal/.test(html)) continue
      const n = exposed(html)
      const isHome = rel(file) === 'index.html' || rel(file) === 'zh-hant/index.html'
      if (isHome ? n !== 1 : n > 1) over.push(`${rel(file)}: ${n} exposed seals`)
    }
    expect(over, over.join('\n')).toEqual([])
  })

  it('every footer seal is aria-hidden', () => {
    const bad: string[] = []
    for (const file of htmlFiles()) {
      const footer = read(file).match(/<footer[\s\S]*?<\/footer>/)?.[0]
      if (!footer || !footer.includes('name-seal')) continue
      if (/name-seal[^>]*role="img"/.test(footer) || !/name-seal[^>]*aria-hidden="true"/.test(footer)) {
        bad.push(rel(file))
      }
    }
    expect(bad, bad.join('\n')).toEqual([])
  })
})
