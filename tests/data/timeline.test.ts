import { describe, expect, it } from 'vitest'
import { timeline, timelineByYear } from '../../src/data/timeline'
import { confirmedFacts, renderableFacts } from '../../src/data/facts'

// Task 4: timeline entries reference fact ids and never restate fact text.
// The visible sentence is the fact's own `en` / `zhHant`, so the timeline
// cannot drift from facts.ts and cannot carry a claim facts.ts does not.
// (Changed from minmeychang's carried test, which checked per-event en/zhHant
// copy: those fields no longer exist, by design.)

const confirmedIds = new Set(confirmedFacts.map((f) => f.id))
const fact = (id: string) => confirmedFacts.find((f) => f.id === id)

describe('timeline', () => {
  it('has entries (the page is no longer a placeholder)', () => {
    expect(timeline.length).toBeGreaterThan(0)
  })

  it('every entry has a factId that exists in confirmedFacts', () => {
    for (const event of timeline) {
      expect(event.factId, `event '${event.id}' has no factId`).toBeTruthy()
      expect(
        confirmedIds.has(event.factId),
        `event '${event.id}' cites '${event.factId}', which is not in confirmedFacts`
      ).toBe(true)
    }
  })

  it('every entry references a renderable fact', () => {
    const renderableIds = new Set(renderableFacts.map((f) => f.id))
    for (const event of timeline) {
      expect(renderableIds.has(event.factId), event.id).toBe(true)
    }
  })

  // Authored order, not just the sorted copy: timelineByYear is sorted by
  // construction, so checking only it could never fail.
  it('entries are authored in date order', () => {
    const years = timeline.map((e) => e.year)
    expect(years).toEqual([...years].sort((a, b) => a - b))
    expect(timelineByYear.map((e) => e.id)).toEqual(timeline.map((e) => e.id))
  })

  // The year column is the one thing an entry states for itself. It must be a
  // year its fact already states, in both languages, or it is an invented date.
  it("every entry's year is stated by its fact, in both locales", () => {
    for (const event of timeline) {
      const f = fact(event.factId)!
      expect(f.en, `event '${event.id}'`).toContain(String(event.year))
      expect(f.zhHant, `event '${event.id}'`).toContain(String(event.year))
    }
  })

  it('has unique ids and cites each fact at most once', () => {
    const ids = timeline.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    const factIds = timeline.map((e) => e.factId)
    expect(new Set(factIds).size).toBe(factIds.length)
  })

  it('never restates fact text: entries carry no copy of their own', () => {
    for (const event of timeline) {
      expect(Object.keys(event).sort(), event.id).toEqual(
        Object.keys(event).filter((k) => ['id', 'year', 'factId', 'yearDisplay'].includes(k)).sort()
      )
    }
  })

  it('provides both locales whenever a display year overrides the real one', () => {
    for (const event of timeline) {
      if (!event.yearDisplay) continue
      expect(event.yearDisplay.en.length).toBeGreaterThan(0)
      expect(event.yearDisplay.zhHant.length).toBeGreaterThan(0)
    }
  })
})
