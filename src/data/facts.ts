// Single source of truth for every factual claim the site makes.
//
// RULE: nothing with status 'unverified' may render. This exists because the
// sibling project shengchangmd shipped an invented Chinese name, an invented
// insurance list and a fabricated Google Maps URL — all of which typechecked
// and built cleanly.
//
//   'confirmed'  — primary source on file; `source` names it
//   'family'     — stated directly by Sheng Chang or his family; `source` dates it
//   'unverified' — drafted but unchecked. DOES NOT RENDER.
//
// ---------------------------------------------------------------------------
// WHY UNVERIFIED CLAIMS ARE NOT IN THIS FILE
//
// This repository is PUBLIC. Unverified claims are drafted assertions about a
// living private person who has not yet reviewed them — and the `noindex` gate
// only covers the rendered site, not the repo, which GitHub indexes and serves
// publicly. Keeping them here would publish exactly the material the review
// gate exists to withhold.
//
// They live in `facts.pending.ts`, which is gitignored. The loader below treats
// a missing pending file as "nothing pending", so the build works for anyone
// who clones this repo without it.
// ---------------------------------------------------------------------------

export type FactStatus = 'confirmed' | 'family' | 'unverified'

export type Fact = {
  id: string
  en: string
  zhHant: string
  status: FactStatus
  /** URL of the primary source, or "confirmed by <who>, YYYY-MM-DD". */
  source?: string
  note?: string
}

/** Verified claims. Safe to render, safe to publish. Empty until the life
 *  site's first confirmed fact is entered; every entry needs a `source`. */
export const confirmedFacts: Fact[] = []

// Loaded via import.meta.glob rather than a static import: the file is
// gitignored and legitimately absent in a fresh clone, and a static import
// would fail the build. glob returns {} when nothing matches.
const pendingModules = import.meta.glob<{ pendingFacts?: Fact[] }>(
  './facts.pending.ts',
  { eager: true }
)

const loadedPending: Fact[] = Object.values(pendingModules).flatMap(
  (m) => m.pendingFacts ?? []
)

/** Drafted but unchecked. Never rendered. Empty unless facts.pending.ts exists locally. */
export const pendingFacts: Fact[] = loadedPending

/** The only facts any page may render.
 *
 * Derived from ALL facts, not just `confirmedFacts`. Filtering `confirmedFacts`
 * alone would make the guard vacuous — that array contains no unverified facts
 * by construction, so the filter could never remove anything and the test
 * asserting "nothing unverified renders" could never fail. Deriving from the
 * union means the status field is what actually decides, which is the point.
 * A fact mislabeled 'confirmed' in either file is then caught by
 * `every renderable fact cites a source`.
 */
export const renderableFacts: Fact[] = [...confirmedFacts, ...pendingFacts].filter(
  (f) => f.status !== 'unverified'
)

export const hasPendingFacts = pendingFacts.length > 0
