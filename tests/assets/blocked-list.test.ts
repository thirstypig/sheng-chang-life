import { describe, it, expect } from 'vitest'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { BLOCKED } from '../../scripts/blocked-photos.mjs'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const SCRIPT = join(ROOT, 'scripts/ingest-photos.mjs')

// Copied from shengchangmd scripts/prepare-photo-assets.sh. These four photos
// show the doctor's home address and named third parties' private
// correspondence. Spelled out literally here so that editing the list cannot
// also edit the expectation.
const EXPECTED = [
  'IMG_1171.HEIC',
  'IMG_1223 copy.HEIC',
  'IMG_1230.HEIC',
  'IMG_1232 copy.HEIC',
]

// Zero-byte inputs fail to decode, so a decode failure also exits non-zero and
// names the file. Only the REFUSED marker is specific to the refusal, so every
// refusal test asserts it; the batch test uses a real decodable sibling.
async function realJpeg() {
  return sharp({ create: { width: 8, height: 8, channels: 3, background: '#888' } })
    .jpeg()
    .toBuffer()
}

function runIngest(files: string[], contents: Record<string, Buffer> = {}) {
  const base = mkdtempSync(join(tmpdir(), 'ingest-blocked-'))
  const incoming = join(base, 'incoming')
  const out = join(base, 'out')
  mkdirSync(incoming)
  for (const f of files) writeFileSync(join(incoming, f), contents[f] ?? '')
  const result = spawnSync('node', [SCRIPT], {
    cwd: ROOT,
    encoding: 'utf8',
    env: { ...process.env, INGEST_IN_DIR: incoming, INGEST_OUT_DIR: out },
  })
  const wrote = (() => {
    try {
      return readdirSync(out)
    } catch {
      return []
    }
  })()
  rmSync(base, { recursive: true, force: true })
  return { ...result, wrote }
}

describe('the BLOCKED photo list', () => {
  it('has exactly the 4 shengchangmd entries', () => {
    expect([...BLOCKED]).toEqual(EXPECTED)
  })

  it('is refused by ingest, naming the file, before anything is processed', () => {
    for (const name of EXPECTED) {
      const r = runIngest([name])
      expect(r.status, `${name} must make ingest exit non-zero`).not.toBe(0)
      expect(r.stderr).toContain('REFUSED')
      expect(r.stderr).toContain(name)
      expect(r.wrote, 'nothing may be written when an input is blocked').toEqual([])
    }
  })

  it('refuses the whole batch when one blocked file sits among others', async () => {
    // IMG_0001.jpg is a real, decodable photo: without the refusal it WOULD be
    // processed and written, so an empty output proves the batch was refused.
    const r = runIngest(['IMG_0001.jpg', BLOCKED[0]], { 'IMG_0001.jpg': await realJpeg() })
    expect(r.status).not.toBe(0)
    expect(r.stderr).toContain('REFUSED')
    expect(r.stderr).toContain(BLOCKED[0])
    expect(r.wrote).toEqual([])
  })

  it('also refuses a case change or a converted extension of a blocked name', () => {
    for (const name of ['img_1171.heic', 'IMG_1230.jpg', 'IMG_1223 copy.jpeg']) {
      const r = runIngest([name])
      expect(r.status, name).not.toBe(0)
      expect(r.stderr, name).toContain('REFUSED')
      expect(r.stderr).toContain(name)
    }
  })

  it('does not refuse a name that merely resembles a blocked one', () => {
    const r = runIngest(['IMG_11710.jpg', 'IMG_1223.jpg'])
    expect(r.stderr).not.toContain('REFUSED')
  })
})
