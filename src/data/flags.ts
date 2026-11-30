// THE switch for the family gallery. Task 11 flips this one constant, after
// Jimmy's privacy review of the people pictured, and nothing else.
//
// While false, every one of these holds, and each reads this constant (none
// hardcodes the exclusion):
//   - /family/ and /zh-hant/family/ carry <meta name="robots" content="noindex,
//     nofollow"> whatever ALLOW_INDEXING says (src/layouts/Base.astro)
//   - the page is not in the nav, the reading order or the home page's list
//     (src/i18n/routes.ts)
//   - the sitemap omits it (src/data/sitemap-filter.ts, used by astro.config.mjs)
//   - no /photo/<id>/ share page exists for a family photo, and the lightbox
//     shows no Share button for one (src/data/photo-links.ts, Archive.astro)
//
// The image files themselves are still ordinary files under public/archive/;
// the gate hides the page, not the bytes. The photographs are not linked from
// anywhere, but anyone holding a URL can fetch them.
export const FAMILY_PUBLIC = false

/** True for a route that must not be reachable or indexable yet. */
export function isGatedRoute(id: string, familyPublic: boolean = FAMILY_PUBLIC): boolean {
  return id === 'family' && !familyPublic
}

/** True for an archive category whose items must not get a share page yet. */
export function isGatedCategory(category: string, familyPublic: boolean = FAMILY_PUBLIC): boolean {
  return category === 'family' && !familyPublic
}
