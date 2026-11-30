import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

// A favicon cannot take a CSS variable, so unlike the seal it ships as two
// exported PNGs (light and dark) chosen by a prefers-color-scheme media query.
// Both must exist, be real PNGs, and be linked from the layout; a link to a
// missing file fails silently as a blank tab icon.

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
const layout = readFileSync(join(ROOT, 'src/layouts/Base.astro'), 'utf8')

describe.each(['favicon.png', 'favicon-dark.png'])('%s', (name) => {
  const file = join(ROOT, 'public', name)

  it('exists and is a PNG', () => {
    expect(existsSync(file), `public/${name} is missing`).toBe(true)
    expect([...readFileSync(file).subarray(0, 8)]).toEqual(PNG_MAGIC)
  })

  it('is linked from the base layout', () => {
    expect(layout).toContain(`/${name}`)
  })
})

describe('favicon links', () => {
  it('serve the dark file only under a dark color scheme', () => {
    expect(layout).toMatch(
      /<link[^>]*rel="icon"[^>]*favicon-dark\.png[^>]*prefers-color-scheme: dark/s,
    )
  })

  it('keep a light default with no media query', () => {
    expect(layout).toMatch(/<link rel="icon" href="\/favicon\.png[^"]*" type="image\/png" \/>/)
  })
})
