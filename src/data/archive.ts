import type { RouteId } from '../i18n/routes'

// The photo and document archive.
//
// Entries may exist WITHOUT an asset. An entry whose `asset` is undefined
// renders as a labeled placeholder tile, so the archive's shape is visible and
// reviewable before any scanning or exporting has happened. This is deliberate:
// it lets the family see what is being asked for, and point at gaps.
//
// BEFORE adding an `asset`, both gates in the spec must be cleared:
//   1. EXIF — phone photographs carry GPS coordinates. Verify the built output,
//      do not trust the image pipeline's defaults.
//   2. Documents — award certificates and the 2001 appointment letter carry a
//      home address, a phone number and a handwritten signature. Crop or redact
//      signatures and addresses BEFORE the file enters public/.
//
// Originals live in src-photos/ and src-documents/, both gitignored. This repo
// is public. Only derived, reviewed, web-sized assets are committed.

export type ArchiveKind = 'photo' | 'document'

export type ArchiveCategory = 'family' | 'community' | 'travel'

export const archiveCategoryOrder: ArchiveCategory[] = ['family', 'community', 'travel']

/** Categories shown on a page of their own instead of in the archive, and the
 *  route of that page. Empty for now; Task 7 and later decide whether any
 *  category earns a page of its own. */
export const categoryPages: Partial<Record<ArchiveCategory, RouteId>> = {}

/** The categories the archive page shows, in order. */
export const archivePageCategories: ArchiveCategory[] = archiveCategoryOrder.filter(
  (c) => !(c in categoryPages),
)

export const archiveCategoryLabels: Record<ArchiveCategory, { en: string; zhHant: string }> = {
  family: { en: 'Family', zhHant: '家庭' },
  community: { en: 'Community & Civic Life', zhHant: '社區與公共生活' },
  travel: { en: 'Travel', zhHant: '旅行' },
}

export type ArchiveItem = {
  id: string
  kind: ArchiveKind
  /** Which section of the archive this belongs to. One category per item —
   *  many photos could fit two, but a second axis (tags) buys browsability
   *  nobody asked for at this scale. Pick the dominant subject. */
  category: ArchiveCategory
  /** Decade bucket for grouping, e.g. 1980. */
  decade: number
  en: string
  zhHant: string
  /** Path under public/. Undefined means "not yet supplied" — renders as a placeholder. */
  asset?: string
  /** What is needed to fill this in. Shown only in the placeholder state. */
  needs?: { en: string; zhHant: string }
  /** A sentence of context under the image. `en`/`zhHant` stay the short label
   *  and the alt text; this is what a reader who does not recognise anyone in
   *  the photograph needs in order to understand what they are looking at.
   *
   *  NO DATE unless the artifact itself carries one, or something in it fixes
   *  the year — where that happens the caption gives the reasoning, not just
   *  the answer. Otherwise the caption simply says nothing about when: the
   *  family supplied these on 2026-08-20 without dates, and saying "undated"
   *  told a reader only that we had nothing, which they could already see.
   *  The `decade` field is an inference and is not presented as fact. */
  caption?: { en: string; zhHant: string }
  /** ISO date the item was added to the site, for the "Recently added" row.
   *  Set it on new additions from 2026-09-28 onward; older items leave it
   *  unset and simply never appear in that row. This is the date the SITE
   *  gained the item, not the date of the photograph, which is `decade`'s job. */
  added?: string
}

// Comments between entries are safe: the local admin editor
// (scripts/admin/archive-io.mjs) keeps a comment with the entry below it,
// through edits and reorders. A comment INSIDE an entry is not safe to edit
// around: the editor refuses to save a change to that entry until the comment
// is moved above it. Context a reader needs belongs in the caption either way.
export const archive: ArchiveItem[] = [

]

export const archiveDecades = [...new Set(archive.map((i) => i.decade))].sort(
  (a, b) => a - b
)

export const suppliedItems = archive.filter((i) => i.asset)
export const placeholderItems = archive.filter((i) => !i.asset)

/** How many items the "Recently added" row shows at most. */
export const RECENT_LIMIT = 8

/** The newest additions to the site, newest first. Relative to the newest
 *  `added` date in the data, never to the build date, so the row cannot empty
 *  itself out on some later deploy just because time passed. Ties keep file
 *  order, which is already the page's order. Archive-page items only: a
 *  calligraphy photo here would open a viewer for a tile the page lacks. */
export function recentlyAdded(items: ArchiveItem[] = archive): ArchiveItem[] {
  return items
    .filter((i) => i.asset && i.added && archivePageCategories.includes(i.category))
    .sort((a, b) => (b.added! < a.added! ? -1 : b.added! > a.added! ? 1 : 0))
    .slice(0, RECENT_LIMIT)
}

export type ArchiveSection = {
  category: ArchiveCategory
  items: ArchiveItem[]
  decades: number[]
}

/** Category first, decade second. At 140+ items a single chronological list
 *  buries a family snapshot between a newspaper clipping and a cruise photo;
 *  grouping by subject first, then by decade within it, keeps each section
 *  legible while still reading oldest-to-newest within a topic.
 *
 *  Extracted from Archive.astro so the grouping logic — category order,
 *  decade dedup/sort, empty-category exclusion — is unit-testable without a
 *  component-rendering harness this project doesn't otherwise use. */
export function buildArchiveSections(items: ArchiveItem[] = archive): ArchiveSection[] {
  return archivePageCategories
    .map((category) => {
      const categoryItems = items.filter((item) => item.category === category)
      const decades = [...new Set(categoryItems.map((i) => i.decade))].sort((a, b) => a - b)
      return { category, items: categoryItems, decades }
    })
    .filter((s) => s.items.length > 0)
}

/** One category's items, in file order (which is already decade order). */
export function itemsForCategory(category: ArchiveCategory): ArchiveItem[] {
  return archive.filter((i) => i.category === category)
}

/** Entries also shown on another category's page, after that page's own
 *  items. The entry keeps its one category (its home page, and where old
 *  /archive#<id> links redirect); this only adds a second appearance. Kept
 *  here rather than as a field on the entry because the local admin editor
 *  writes back only the fields it knows, and would drop one. */
export const alsoShownOn: Partial<Record<ArchiveCategory, string[]>> = {}

/** Everything a category's page shows: its own items, then any extras. */
export function itemsForPage(category: ArchiveCategory): ArchiveItem[] {
  const extras = (alsoShownOn[category] ?? []).map((id) => {
    const item = archive.find((i) => i.id === id)
    if (!item) throw new Error(`alsoShownOn.${category}: no archive entry '${id}'`)
    return item
  })
  return [...itemsForCategory(category), ...extras]
}

/** True when a caption opens by restating its own title ("Crab fishing" /
 *  "Crab fishing, with a landing net…"). The page then shows the caption
 *  alone rather than the same words twice. Captions are not edited to fix
 *  this, because share text is the caption and must make sense on its own. */
export function captionRepeatsTitle(title: string, caption: string): boolean {
  const t = title.trim().toLowerCase()
  return t.length > 0 && caption.trim().toLowerCase().startsWith(t)
}
