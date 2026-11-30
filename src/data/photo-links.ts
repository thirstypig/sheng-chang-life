import { archive, categoryPages, type ArchiveItem } from './archive'
import { routePath } from '../i18n/routes'
import { isGatedCategory } from './flags'
import { getTranslation, photoShareText, type Locale } from '../i18n/ui'

// Share links for single photos. A link like /recognition#<id> previews as the
// generic site card, because messaging apps drop the #fragment when they fetch
// a preview. /photo/<id> is a real page carrying that photo's own preview
// tags; it forwards the visitor straight on to photoHomePath() + '#<id>'.
// Pages: src/pages/photo/[id].astro and its zh-hant twin.

/** Whether an item may have a /photo/<id>/ page and a Share button: it has a
 *  published image, and its category is not gated (family, until FAMILY_PUBLIC
 *  in src/data/flags.ts). */
export function isShareable(item: ArchiveItem, familyPublic?: boolean): boolean {
  return Boolean(item.asset) && !isGatedCategory(item.category, familyPublic)
}

/** Every item that can be shared. */
export const sharedItems: ArchiveItem[] = archive.filter((i) => isShareable(i))

/** The getStaticPaths result of both photo/[id].astro pages (English and zh-hant). */
export function sharePathParams(items: ArchiveItem[] = archive, familyPublic?: boolean) {
  return items
    .filter((i) => isShareable(i, familyPublic))
    .map((item) => ({ params: { id: item.id }, props: { item } }))
}

/** '/photo/' or '/zh-hant/photo/': the archive viewer appends '<id>/' itself. */
export function photoShareBase(locale: Locale): string {
  return `${locale === 'en' ? '' : '/zh-hant'}/photo/`
}

/** Trailing slash included: GitHub Pages would otherwise redirect once. */
export function photoSharePath(locale: Locale, id: string): string {
  return `${photoShareBase(locale)}${id}/`
}

/** The page the item lives on: its category's own page, else the family page.
 *  An item also shown on a second page (alsoShownOn) still goes home. */
export function photoHomePath(locale: Locale, item: ArchiveItem): string {
  return routePath(locale, categoryPages[item.category] ?? 'family')
}

const pick = (locale: Locale, v: { en: string; zhHant: string }) => (locale === 'en' ? v.en : v.zhHant)

/** The text the Share button sends. Includes the credit when the item has one:
 *  a card showing a permission-conditioned photograph must carry the condition. */
export function shareText(locale: Locale, item: ArchiveItem): string {
  return photoShareText(
    locale,
    item.caption ? pick(locale, item.caption) : '',
    item.credit ? pick(locale, item.credit) : '',
  )
}

/** og:description and twitter:description of the item's share page. */
export function shareDescription(locale: Locale, item: ArchiveItem): string {
  const label = pick(locale, item)
  const body = item.caption ? shareText(locale, item) : `${label} — ${getTranslation(locale, 'siteName')}`
  // With no caption, shareText is just the name; the credit must still appear.
  if (item.credit && !body.includes(pick(locale, item.credit))) return `${body} ${pick(locale, item.credit)}`
  return body
}
