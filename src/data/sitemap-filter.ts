import { FAMILY_PUBLIC } from './flags'
import { reviewed, type Locale } from '../i18n/ui'

/** The sitemap's page filter, kept out of astro.config.mjs so a test can call it.
 *  og-card exists only as the source for the share image, and /photo/<id> pages
 *  only forward a shared link on (src/data/photo-links.ts); neither is a page
 *  anyone should land on from search. The family pages stay out until
 *  FAMILY_PUBLIC (src/data/flags.ts) is set.
 *
 *  A locale whose copy is not `reviewed` (src/i18n/ui.ts) is noindex in
 *  Base.astro, so its pages stay out of the sitemap too: a sitemap that lists a
 *  page its own robots meta de-indexes contradicts itself. */
export function sitemapFilter(
  page: string,
  familyPublic: boolean = FAMILY_PUBLIC,
  isReviewed: Record<Locale, boolean> = reviewed,
): boolean {
  if (page.includes('/og-card') || page.includes('/photo/')) return false
  const path = new URL(page).pathname
  const locale: Locale = /^\/zh-hant(\/|$)/.test(path) ? 'zh-hant' : 'en'
  if (!isReviewed[locale]) return false
  if (!familyPublic && /^(\/zh-hant)?\/family\/?$/.test(path)) return false
  return true
}
