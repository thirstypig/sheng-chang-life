import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

// Ported from shengchangmd's tests/styles/contrast.test.ts and adapted to THIS
// repo's tokens (--brand, --brand-contrast, --text-strong, --text-soft,
// --surface, --rule, --seal). It has no --brand-fill, --on-dark or --text
// tokens, so those assertions are not carried over rather than faked.
//
// No other check here resolves a color. A token missing from a dark block
// silently keeps its light value: the seal would stay a light-theme red on a
// near-black page and nothing else would notice.

const CSS = readFileSync('src/styles/global.css', 'utf8')

/** The declarations inside the first block whose selector text matches `selector`. */
function block(selector: string): Record<string, string> {
  const start = CSS.indexOf(selector)
  if (start === -1) throw new Error(`no ${selector} block in global.css`)
  const open = CSS.indexOf('{', start)
  let depth = 0
  let end = CSS.length
  for (let i = open; i < CSS.length; i++) {
    if (CSS[i] === '{') depth++
    else if (CSS[i] === '}' && --depth === 0) {
      end = i
      break
    }
  }
  const out: Record<string, string> = {}
  for (const m of CSS.slice(open, end).matchAll(/(--[a-z-]+)\s*:\s*(#[0-9a-fA-F]{6})\s*;/g)) out[m[1]!] = m[2]!
  return out
}

const LIGHT = block(':root {\n  --brand') // the first :root with tokens
const DARK = block(":root[data-theme='dark']")
const DARK_AUTO = block(":root:not([data-theme='light'])")
const LIGHT_EXPLICIT = block(":root[data-theme='light']")

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}
function hue(hex: string) {
  const [r, g, b] = rgb(hex).map((v) => v / 255) as [number, number, number]
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  if (d === 0) return 0
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return (h * 60 + 360) % 360
}
const hueGap = (a: string, b: string) => {
  const d = Math.abs(hue(a) - hue(b)) % 360
  return d > 180 ? 360 - d : d
}

const TOKENS = ['--brand', '--brand-contrast', '--text-strong', '--text-soft', '--surface', '--rule', '--seal']

describe('the token blocks parse, so nothing below can pass vacuously', () => {
  it('reads every theme block with every token', () => {
    for (const [name, b] of Object.entries({ LIGHT, DARK, DARK_AUTO, LIGHT_EXPLICIT })) {
      for (const t of TOKENS) expect(b[t], `${name} lacks ${t}`).toMatch(/^#[0-9a-f]{6}$/i)
    }
  })

  it('--seal is redefined in BOTH dark blocks (the OS-dark media query and data-theme=dark)', () => {
    expect(DARK['--seal']).toBeDefined()
    expect(DARK_AUTO['--seal']).toBeDefined()
    expect(DARK['--seal']).not.toBe(LIGHT['--seal'])
    expect(DARK_AUTO['--seal']).not.toBe(LIGHT['--seal'])
  })

  it('the two dark blocks agree token for token, and the explicit light block matches :root', () => {
    expect(DARK_AUTO).toEqual(DARK)
    expect(LIGHT_EXPLICIT).toEqual(LIGHT)
  })
})

describe('key pairs meet WCAG AA in both themes', () => {
  const themes = { light: LIGHT, dark: DARK }
  const pairs: Array<[string, string, string, number]> = [
    ['text-strong on surface', '--text-strong', '--surface', 7],
    ['text-soft on surface', '--text-soft', '--surface', 4.5],
    ['brand (text/links) on surface', '--brand', '--surface', 4.5],
    ['brand-contrast on brand (filled controls)', '--brand-contrast', '--brand', 4.5],
    ['seal on surface (non-text mark, held to text AA)', '--seal', '--surface', 4.5],
  ]
  for (const [theme, tokens] of Object.entries(themes)) {
    for (const [label, fg, bg, min] of pairs) {
      it(`${theme}: ${label} >= ${min}:1`, () => {
        expect(contrast(tokens[fg]!, tokens[bg]!)).toBeGreaterThanOrEqual(min)
      })
    }
  }
})

describe('--seal stays one cinnabar ink at two lightnesses', () => {
  it('does not change hue between themes', () => {
    expect(hueGap(LIGHT['--seal']!, DARK['--seal']!)).toBeLessThan(25)
  })
  it('is not silently the same value as --brand', () => {
    expect(LIGHT['--seal']).not.toBe(LIGHT['--brand'])
    expect(DARK['--seal']).not.toBe(DARK['--brand'])
  })
  it('--brand keeps its hue between themes', () => {
    expect(hueGap(LIGHT['--brand']!, DARK['--brand']!)).toBeLessThan(25)
  })
})
