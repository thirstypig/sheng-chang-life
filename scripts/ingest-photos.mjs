#!/usr/bin/env node
// Turns a folder of raw photographs into web-ready, metadata-free assets.
//
//   1. drop originals into src-photos/incoming/   (gitignored)
//   2. npm run photos
//      Inputs on the BLOCKED list (scripts/blocked-photos.mjs) are refused. Matching
//      is exact on the filename stem (case-insensitive, extension ignored); it does
//      NOT catch renamed copies such as "IMG_1223 copy 2" or "IMG_1171 (1)".
//   3. review public/archive/, then reference the files from src/data/archive.ts
//
// WHY THIS EXISTS. Photographs are about to arrive from three directions — her
// Instagram export, the Arcadia Chinese School group, and physical boxes — and
// every one of those routes carries the same hazard. The two award
// certificates already proved it: both were iPhone HEICs shot at the house,
// both carried the house's GPS coordinates. Publishing a phone photo
// unprocessed publishes wherever it was taken.
//
// WHAT THIS DOES NOT DO. It cannot see a home address printed on a certificate,
// a phone number on a school program, or a face whose owner has not agreed to
// appear. Those need eyes, and redaction has to happen BEFORE a file goes into
// src-photos/incoming/: this repo has no redaction tool, so crop or mask the
// original by hand and check the result by looking at it.
//
// So: this handles the hazard a machine can handle, and refuses to imply it
// handled the rest.

import sharp from 'sharp'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs'
import { join, extname, basename } from 'node:path'
import { tmpdir } from 'node:os'
import { BLOCKED } from './blocked-photos.mjs'

// The env overrides exist so tests can point the script at a temp dir; the
// defaults are the real locations.
const IN_DIR = process.env.INGEST_IN_DIR || 'src-photos/incoming'
const OUT_DIR = process.env.INGEST_OUT_DIR || 'public/archive'
const MAX_WIDTH = 1600

const RASTER = new Set(['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff'])
const HEIC = new Set(['.heic', '.heif'])

if (!existsSync(IN_DIR)) {
  mkdirSync(IN_DIR, { recursive: true })
  console.log(`ingest-photos: created ${IN_DIR}. Drop photographs in and re-run.`)
  process.exit(0)
}

// REFUSE BLOCKED PHOTOS FIRST, before the output dir exists or any file is
// decoded. Matching is on the filename stem, case-insensitively, ignoring the
// extension: a blocked HEIC re-saved as .jpg is the same photograph. The
// cost is a harmless false positive if an unrelated file shares a stem; a
// refusal is cheap and a leak is not. Every entry is checked, not only images.
const stem = (name) => basename(name, extname(name)).toLowerCase()
const blockedStems = new Map(BLOCKED.map((b) => [stem(b), b]))
const blockedHits = readdirSync(IN_DIR).filter((f) => blockedStems.has(stem(f)))
if (blockedHits.length > 0) {
  console.error(
    `ingest-photos: REFUSED. ${blockedHits.length} input(s) are on the BLOCKED list ` +
      `(scripts/blocked-photos.mjs); nothing was processed:\n` +
      blockedHits.map((f) => `  ${f}  (blocked as ${blockedStems.get(stem(f))})`).join('\n') +
      `\nRemove them from ${IN_DIR}. Never delete a BLOCKED entry without a fresh privacy review.`
  )
  process.exit(1)
}

mkdirSync(OUT_DIR, { recursive: true })

// sharp cannot decode some iPhone HEICs — libheif rejects them for exceeding
// its iref reference limit. sips reads them without complaint.
function decodeHeic(src) {
  const out = join(tmpdir(), `ingest-${basename(src, extname(src))}.jpg`)
  execFileSync('sips', ['-s', 'format', 'jpeg', src, '--out', out], { stdio: 'ignore' })
  return out
}

const slug = (name) =>
  basename(name, extname(name))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const files = readdirSync(IN_DIR).filter((f) => {
  const ext = extname(f).toLowerCase()
  return RASTER.has(ext) || HEIC.has(ext)
})

if (files.length === 0) {
  console.log(`ingest-photos: nothing in ${IN_DIR}.`)
  process.exit(0)
}

let failures = 0

for (const file of files) {
  const src = join(IN_DIR, file)
  const out = join(OUT_DIR, `${slug(file)}.jpg`)
  let decoded = null

  try {
    const input = HEIC.has(extname(file).toLowerCase())
      ? (decoded = decodeHeic(src))
      : src

    await sharp(input)
      .rotate() // bake in EXIF orientation before the metadata is dropped
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      // No .withMetadata(). Omitting it IS the strip — that call is what would
      // carry EXIF, and therefore GPS, into the output.
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(out)

    // Assert rather than assume. This project has found nine separate tools
    // that reported success for work they had not performed.
    const meta = await sharp(out).metadata()
    const leaked = Boolean(meta.exif || meta.gps || meta.xmp)
    if (leaked) failures++

    console.log(
      `  ${basename(out).padEnd(38)} ${meta.width}x${meta.height}  ` +
        (leaked ? 'METADATA LEAK — DO NOT COMMIT' : 'no exif/gps/xmp')
    )
  } catch (error) {
    failures++
    console.error(`  ${file.padEnd(38)} FAILED — ${error.message}`)
  } finally {
    if (decoded) rmSync(decoded, { force: true })
  }
}

console.log(
  `\ningest-photos: ${files.length - failures}/${files.length} processed into ${OUT_DIR}.\n` +
    `\nBEFORE COMMITTING, LOOK AT EACH ONE. This script strips metadata; it cannot\n` +
    `see a home address on a certificate, a phone number on a program, or a\n` +
    `face whose owner has not agreed to appear. This repo has no redaction\n` +
    `tool: redact the original by hand before it goes into the incoming\n` +
    `folder, then re-run this script.\n`
)

if (failures > 0) process.exitCode = 1
else execFileSync('node', ['scripts/build-thumbs.mjs'], { stdio: 'inherit' })
