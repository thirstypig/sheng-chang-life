import { describe, expect, it } from 'vitest'
import { figures } from '../../src/data/figures'
import { confirmedFacts } from '../../src/data/facts'

// A headline figure is a number in a large font: a factual claim with its
// citation stripped off. Each one names a fact, renders that fact's own text
// as its label, and may only display a value the fact itself prints.
const fact = (id: string) => confirmedFacts.find((f) => f.id === id)

describe('home figures', () => {
  it('has figures', () => {
    expect(figures.length).toBeGreaterThan(0)
  })

  it('every figure names a fact in confirmedFacts', () => {
    for (const f of figures) {
      expect(fact(f.factId), `figure '${f.id}' cites '${f.factId}'`).toBeDefined()
    }
  })

  it("every value is printed by its fact, in the same locale", () => {
    for (const f of figures) {
      expect(fact(f.factId)!.en, f.id).toContain(f.value.en)
      expect(fact(f.factId)!.zhHant, f.id).toContain(f.value.zhHant)
    }
  })

  it('carries no label of its own', () => {
    for (const f of figures) {
      expect(Object.keys(f).sort(), f.id).toEqual(['factId', 'id', 'value'])
    }
  })
})
