import { FAMILY_PUBLIC } from './flags'

/** The sitemap's page filter, kept out of astro.config.mjs so a test can call it.
 *  og-card exists only as the source for the share image, and /photo/<id> pages
 *  only forward a shared link on (src/data/photo-links.ts); neither is a page
 *  anyone should land on from search. The family pages stay out until
 *  FAMILY_PUBLIC (src/data/flags.ts) is set. */
export function sitemapFilter(page: string, familyPublic: boolean = FAMILY_PUBLIC): boolean {
  if (page.includes('/og-card') || page.includes('/photo/')) return false
  const path = new URL(page).pathname
  if (!familyPublic && /^(\/zh-hant)?\/family\/?$/.test(path)) return false
  return true
}
