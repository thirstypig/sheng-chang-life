import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { archive } from '../../src/data/archive'

/**
 * No published image may carry an EXIF GPS block. Ported from shengchangmd,
 * where 90 of 189 published JPEGs carried the doctor's home address as GPS
 * coordinates while every text-based guard passed. This parses JPEG segments
 * directly rather than shelling out to exiftool, which CI does not have.
 *
 * VACUOUS-PASS GUARD. public/archive/ is empty until the first photos are
 * ingested, and "zero files with GPS" is trivially true of zero files. The
 * floor is therefore derived, not hardcoded: every archive entry whose asset
 * lives under /archive/ must exist as a file and be scanned. While the archive
 * has no assets the floor is 0 and the count is printed; the moment an entry
 * gains an asset, the guard arms itself and a missing or unscanned file fails.
 * The parser itself is proven separately on synthetic JPEGs, so it cannot be
 * a silent no-op either.
 */

const ROOT = fileURLToPath(new URL('../..', import.meta.url))
const ARCHIVE_DIR = join(ROOT, 'public/archive')
const GPS_INFO_TAG = 0x8825

function jpegFiles(dir: string): string[] {
  if (!existsSync(dir)) return []
  return readdirSync(dir).flatMap((entry) => {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) return jpegFiles(full)
    return /\.jpe?g$/i.test(entry) ? [full] : []
  })
}

function hasExifGpsBlock(buf: Buffer): boolean {
  if (buf.length < 4 || buf.readUInt16BE(0) !== 0xffd8) {
    throw new Error('not a JPEG (missing SOI marker)')
  }
  let offset = 2
  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff) break
    const marker = buf[offset + 1]
    if (marker === 0xda) break
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2
      continue
    }
    const segmentLength = buf.readUInt16BE(offset + 2)
    const segmentStart = offset + 4
    const segmentEnd = segmentStart + segmentLength - 2
    if (marker === 0xe1 && buf.toString('ascii', segmentStart, segmentStart + 6) === 'Exif\0\0') {
      if (parseExifForGps(buf, segmentStart + 6)) return true
    }
    offset = segmentEnd
  }
  return false
}

function parseExifForGps(buf: Buffer, tiffStart: number): boolean {
  const order = buf.toString('ascii', tiffStart, tiffStart + 2)
  const little = order === 'II'
  if (!little && order !== 'MM') return false
  const u16 = (o: number) => (little ? buf.readUInt16LE(o) : buf.readUInt16BE(o))
  const u32 = (o: number) => (little ? buf.readUInt32LE(o) : buf.readUInt32BE(o))
  const ifd0 = tiffStart + u32(tiffStart + 4)
  if (ifd0 + 2 > buf.length) return false
  const count = u16(ifd0)
  for (let i = 0; i < count; i++) {
    const entry = ifd0 + 2 + i * 12
    if (entry + 12 > buf.length) break
    if (u16(entry) === GPS_INFO_TAG) return true
  }
  return false
}

/** A minimal JPEG: SOI, one EXIF APP1 whose IFD0 holds the given tags, SOS. */
function syntheticJpeg(tags: number[]): Buffer {
  const tiff = Buffer.alloc(8 + 2 + tags.length * 12 + 4)
  tiff.write('II', 0, 'ascii')
  tiff.writeUInt16LE(42, 2)
  tiff.writeUInt32LE(8, 4)
  tiff.writeUInt16LE(tags.length, 8)
  tags.forEach((t, i) => tiff.writeUInt16LE(t, 10 + i * 12))
  const payload = Buffer.concat([Buffer.from('Exif\0\0', 'ascii'), tiff])
  const app1 = Buffer.alloc(4)
  app1.writeUInt16BE(0xffe1, 0)
  app1.writeUInt16BE(payload.length + 2, 2)
  return Buffer.concat([Buffer.from([0xff, 0xd8]), app1, payload, Buffer.from([0xff, 0xda, 0, 2])])
}

const FILES = jpegFiles(ARCHIVE_DIR)
const declared = archive
  .map((i) => i.asset)
  .filter((a): a is string => typeof a === 'string' && a.startsWith('/archive/'))

describe('the GPS parser is not a no-op', () => {
  it('detects a GPS tag in a synthetic JPEG', () => {
    expect(hasExifGpsBlock(syntheticJpeg([0x010f, GPS_INFO_TAG]))).toBe(true)
  })
  it('passes a synthetic JPEG with EXIF but no GPS tag', () => {
    expect(hasExifGpsBlock(syntheticJpeg([0x010f, 0x0112]))).toBe(false)
  })
})

describe('images under public/archive/ carry no EXIF GPS block', () => {
  it('scans every file the archive declares, so it cannot pass vacuously', () => {
    // Visible in the run output: 0 declared means the guard is not yet armed.
    console.log(
      `image-metadata: ${declared.length} archive asset(s) declared, ${FILES.length} JPEG(s) scanned` +
        (declared.length === 0 ? ' (guard not armed: archive has no assets yet)' : ''),
    )
    const scanned = new Set(FILES.map((f) => '/' + relative(join(ROOT, 'public'), f)))
    const missing = declared.filter((a) => /\.jpe?g$/i.test(a) && !scanned.has(a))
    expect(missing, 'archive entries whose JPEG is missing from public/archive/').toEqual([])
    expect(FILES.length).toBeGreaterThanOrEqual(
      declared.filter((a) => /\.jpe?g$/i.test(a)).length,
    )
  })

  it('has zero files with a GPS block', () => {
    const withGps = FILES.filter((f) => hasExifGpsBlock(readFileSync(f))).map((f) =>
      relative(ROOT, f),
    )
    expect(
      withGps,
      'These files carry EXIF GPS. Re-export with `npm run photos`, which strips metadata.',
    ).toEqual([])
  })
})
