import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { renderableFacts } from '../../src/data/facts'

// Three claims from the family's own biography that shengchangmd.com's About
// page carried until 2026-11-30 (PR #103), when its civic history moved here.
// No document corroborates them, so they are 'family' tier, never 'confirmed',
// and the Story must state them as they were supplied, not stronger.

const fact = (id: string) => renderableFacts.find((f) => f.id === id)
const story = (l: string) =>
  readFileSync(`src/content/story/${l}.md`, 'utf8').replace(/^---[\s\S]*?---/, '').replace(/\s+/g, ' ')

const IDS = ['aca-founding-president', 'library-renovation-role', 'police-hq-support']

describe('family-supplied biography facts', () => {
  it('all three exist, are family tier, and date their source', () => {
    for (const id of IDS) {
      const f = fact(id)
      expect(f, `missing fact ${id}`).toBeDefined()
      expect(f!.status, `${id} must be 'family', not 'confirmed'`).toBe('family')
      expect(f!.source, `${id} source must be dated`).toMatch(/2026-08-0[56]/)
    }
  })

  it('the English Story states them', () => {
    const en = story('en')
    expect(en).toContain('founding president from 1982 to 1990')
    expect(en).toContain('influential in the renovation of the Arcadia Public Library')
    expect(en).toContain('a strong supporter of the new Arcadia police headquarters')
  })

  it('the Chinese Story states them', () => {
    const zh = story('zh-hant')
    expect(zh).toContain('1982 年至 1990 年擔任創會會長')
    expect(zh).toContain('Arcadia 公共圖書館的整修扮演了重要角色')
    expect(zh).toContain('大力支持新建的 Arcadia 警察總部')
  })
})
