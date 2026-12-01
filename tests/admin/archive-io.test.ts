import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { ARCHIVE_PATH, loadArchive, saveArchive } from '../../scripts/admin/archive-io.mjs'

// The admin editor writes src/data/archive.ts by copying unedited entries
// through as text. These tests run it against a fixture in a temp directory,
// never the real file.

// Guard: if a path argument is ever ignored again, saves land on the real
// archive.ts. That happened while writing these tests. Fail loudly if so.
let realBefore: string
beforeAll(() => {
  realBefore = readFileSync(ARCHIVE_PATH, 'utf8')
})
afterAll(() => {
  expect(readFileSync(ARCHIVE_PATH, 'utf8'), 'a test wrote to the real archive.ts').toBe(realBefore)
})

const entry = (id: string, extra = '') => `  {
    id: '${id}',
    kind: 'photo',
    decade: 1980,
    category: 'family',
    en: '${id} en',
    zhHant: '${id} zh',${extra}
  },`

const fixture = (body: string) => `export const archiveCategoryOrder = ['family']
export const archiveCategoryLabels = { family: { en: 'Family', zhHant: '家庭' } }

export const archive: ArchiveItem[] = [
${body}
]

export const archiveDecades = [1980]
`

let dir: string
let path: string

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'archive-io-test-'))
  path = join(dir, 'archive.ts')
})

afterEach(() => {
  rmSync(dir, { recursive: true, force: true })
})

const write = (body: string) => writeFileSync(path, fixture(body))
const read = () => readFileSync(path, 'utf8')

type Item = { id: string; en: string }

async function edit(fn: (items: Item[]) => Item[]) {
  const { items } = await loadArchive(path)
  await saveArchive(fn(items), path)
}

describe('saveArchive', () => {
  it('a no-op save of the real archive.ts is byte-identical', async () => {
    // Fails if any part of the file is regenerated or re-spaced on a save
    // that changed nothing.
    copyFileSync(ARCHIVE_PATH, path)
    await edit((items) => items)
    expect(read()).toBe(readFileSync(ARCHIVE_PATH, 'utf8'))
  })

  it('keeps a comment between entries when an unrelated entry is edited', async () => {
    // The 2026-09-29 bug: splitBlocks kept only `{ … },` text, so this
    // comment vanished on any save.
    write(['', entry('a'), '  // about b', entry('b'), entry('c')].join('\n'))
    await edit((items) => items.map((i) => (i.id === 'c' ? { ...i, en: 'changed' } : i)))
    expect(read()).toContain(`  // about b\n${entry('b')}`)
  })

  it('moves a comment with the entry below it when entries are reordered', async () => {
    write(['', entry('a'), '  // about b', entry('b')].join('\n'))
    await edit((items) => [items[1]!, items[0]!])
    expect(read()).toContain(`[\n\n  // about b\n${entry('b')}\n${entry('a')}\n]`)
  })

  it('carries the comment above a deleted entry to the next entry, rather than dropping it', async () => {
    write(['', entry('a'), '  // about b', entry('b'), entry('c')].join('\n'))
    await edit((items) => items.filter((i) => i.id !== 'b'))
    expect(read()).toContain(`  // about b\n${entry('c')}`)
    expect(read()).not.toContain("id: 'b'")
  })

  it('keeps a comment after the last entry', async () => {
    write(['', entry('a'), entry('b'), '  // end of list'].join('\n'))
    await edit((items) => items.map((i) => (i.id === 'a' ? { ...i, en: 'changed' } : i)))
    expect(read()).toContain(`${entry('b')}\n  // end of list\n]`)
  })

  it('refuses to regenerate an edited entry that has a comment inside it, and leaves the file alone', async () => {
    // renderBlock rebuilds an edited entry from its fields, which would
    // silently drop a comment inside it.
    write(['', entry('a', '\n    // keep me')].join('\n'))
    const before = read()
    await expect(
      edit((items) => items.map((i) => ({ ...i, en: 'changed' })))
    ).rejects.toThrow(/comment/)
    expect(read()).toBe(before)
  })

  it('a URL inside a string is not mistaken for a comment', async () => {
    write(['', entry('a', "\n    asset: 'https://example.com/a.jpg',")].join('\n'))
    await edit((items) => items.map((i) => ({ ...i, en: 'changed' })))
    expect(read()).toContain("en: \"changed\"")
  })
})

describe('credit', () => {
  const CREDIT = { en: 'Courtesy of X', zhHant: '照片由 X 提供' }
  const creditExtra = `
    credit: {
      en: 'Courtesy of X',
      zhHant: '照片由 X 提供',
    },`

  it('round-trips: a credit already in the file survives an edit to another field', async () => {
    // The minmeychang trap: a field missing from EDITABLE_KEYS is silently
    // deleted the first time the entry is saved.
    write(['', entry('a', creditExtra)].join('\n'))
    await edit((items) => items.map((i) => ({ ...i, en: 'changed' })))
    const { items } = await loadArchive(path)
    expect(items[0].credit).toEqual(CREDIT)
    expect(items[0].en).toBe('changed')
  })

  it('round-trips: a credit added through the editor is written and read back', async () => {
    write(['', entry('a')].join('\n'))
    await edit((items) => items.map((i) => ({ ...i, credit: CREDIT })))
    const { items } = await loadArchive(path)
    expect(items[0].credit).toEqual(CREDIT)
  })

  it('rejects a credit that is not { en: string, zhHant: string }', async () => {
    write(['', entry('a')].join('\n'))
    const before = read()
    for (const bad of ['plain string', { en: 'only english' }, { en: 1, zhHant: 'x' }, []]) {
      await expect(
        edit((items) => items.map((i) => ({ ...i, credit: bad }))),
        JSON.stringify(bad)
      ).rejects.toThrow(/credit/)
    }
    expect(read()).toBe(before)
  })
})

describe('validation before anything is written', () => {
  const bad = async (patch: Record<string, unknown>, message: RegExp) => {
    write(['', entry('a')].join('\n'))
    const before = read()
    await expect(edit((items) => items.map((i) => ({ ...i, ...patch })))).rejects.toThrow(message)
    expect(read(), 'a rejected save must leave the file untouched').toBe(before)
  }

  it("rejects a decade that would inject code into the TypeScript source", async () => {
    await bad({ decade: "1990, x: require('fs')" }, /decade/)
  })

  it('rejects a decade that is a numeric string, a float, or out of range', async () => {
    await bad({ decade: '1990' }, /decade/)
    await bad({ decade: 1990.5 }, /decade/)
    await bad({ decade: 1800 }, /decade/)
    await bad({ decade: 2200 }, /decade/)
  })

  it('accepts an absent decade and writes none', async () => {
    write(['', entry('a')].join('\n'))
    await edit((items) => items.map((i) => ({ ...i, decade: undefined, en: 'x' })))
    expect(read()).not.toMatch(/decade: (?!1980)/)
    const { items } = await loadArchive(path)
    expect(items[0].decade).toBeUndefined()
  })

  it('rejects a category outside the set the file declares', async () => {
    await bad({ category: 'bogus' }, /category/)
    await bad({ category: "family', x: 1, y: '" }, /category/)
  })

  it('rejects a kind outside photo and document', async () => {
    await bad({ kind: 'video' }, /kind/)
  })

  it('rejects a non-string in any string field', async () => {
    await bad({ en: 5 }, /en/)
    await bad({ zhHant: { x: 1 } }, /zhHant/)
    await bad({ asset: 42 }, /asset/)
    await bad({ caption: { en: 'a', zhHant: 7 } }, /caption/)
  })

  it('rejects the whole save when only one of several items is invalid', async () => {
    write(['', entry('a'), entry('b')].join('\n'))
    const before = read()
    await expect(
      edit((items) => items.map((i) => (i.id === 'b' ? { ...i, decade: 'x' } : { ...i, en: 'changed' })))
    ).rejects.toThrow(/decade/)
    expect(read()).toBe(before)
  })
})

