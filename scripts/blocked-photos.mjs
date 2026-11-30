// Photographs that must NEVER be published, by source filename.
//
// Copied verbatim from shengchangmd scripts/prepare-photo-assets.sh (BLOCKED).
// These four show the doctor's home address and the private correspondence of
// named third parties (a Governor's letter, a school-district letter, a
// campaign-donation letter, a Senator's letter).
//
// NO ENTRY MAY BE REMOVED WITHOUT A FRESH PRIVACY REVIEW. And absence from this
// list does NOT make a photo safe: it encodes only what has already been
// checked, not what is clear. Every photo still needs eyes.
//
// One list: scripts/ingest-photos.mjs and tests/assets/blocked-list.test.ts
// both import it.

/** @type {readonly string[]} */
export const BLOCKED = Object.freeze([
  'IMG_1171.HEIC',
  'IMG_1223 copy.HEIC',
  'IMG_1230.HEIC',
  'IMG_1232 copy.HEIC',
])
