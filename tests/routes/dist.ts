import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

// Shared by the tests that read the BUILT site. Mirrors shengchangmd's
// internal-links-exist.test.ts: without dist/ they skip, unless REQUIRE_DIST is
// set (the post-build CI step), where a missing dist/ is a failure. Without
// that, `npm test` (which runs before the build) would skip them forever and
// they would never guard anything.

export const DIST = join(process.cwd(), 'dist')

export function htmlFiles(dir: string = DIST): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    return statSync(full).isDirectory() ? htmlFiles(full) : full.endsWith('.html') ? [full] : []
  })
}

/** Path relative to dist/, with forward slashes: 'zh-hant/story/index.html'. */
export const rel = (file: string) => file.slice(DIST.length + 1).split('\\').join('/')

export const read = (file: string) => readFileSync(file, 'utf8')

/** Run `body` only when dist/ exists; skip (or fail under REQUIRE_DIST) otherwise. */
export function describeBuilt(name: string, body: () => void) {
  describe(name, () => {
    if (!existsSync(DIST)) {
      if (process.env.REQUIRE_DIST) {
        it('dist/ must exist when REQUIRE_DIST is set', () => {
          expect.fail('dist/ not found, but REQUIRE_DIST is set: run this after `npm run build`')
        })
      } else {
        it.skip('dist/ not found; run `npm run build` first', () => {})
      }
      return
    }
    body()
  })
}
