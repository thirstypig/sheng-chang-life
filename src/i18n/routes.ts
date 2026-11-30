import { type Locale, type UiKey } from './ui'
import { isGatedRoute } from '../data/flags'

// Single source of truth for the site's pages: drives the persistent
// navigation, the previous/next links, and tests/i18n/route-coverage.test.ts.
//
// Structure follows senior-UX guidance (NN/g): several short pages with plain,
// persistent navigation beat one long scroll for older readers,
// who are this site's actual audience. Deliberately FLAT — no
// sublevels, one function per link, home reachable from everywhere.
//
// The cost is twice as many bilingual routes as one page, which is exactly the surface
// where English silently leaks onto a Chinese page. Hence the route test.

export type RouteId = 'home' | 'story' | 'timeline' | 'recognition' | 'videos' | 'family'

export type Route = {
  id: RouteId
  /** Path segment after the locale prefix. Empty string is the home page. */
  segment: string
  /** Full label, used for page headings and previous/next links. */
  labelKey: UiKey
  /** Short label for the top bar, which must also hold the controls. */
  navLabelKey: UiKey
  /** Meta description. A distinct one per page: reusing the site tagline on
   *  every page gives search engines six identical snippets to choose from. */
  descKey: UiKey
  /** Home is the hub; it is not part of the previous/next reading order. */
  inReadingOrder: boolean
}

/** Every route that has a page, gated or not. */
export const allRoutes: Route[] = [
  {
    id: 'home',
    descKey: 'descHome',
    segment: '',
    labelKey: 'navHome',
    navLabelKey: 'navHome',
    inReadingOrder: false,
  },
  {
    id: 'story',
    descKey: 'descStory',
    segment: '/story',
    labelKey: 'storyHeading',
    navLabelKey: 'navStory',
    inReadingOrder: true,
  },
  {
    id: 'timeline',
    descKey: 'descTimeline',
    segment: '/timeline',
    labelKey: 'timelineHeading',
    navLabelKey: 'navTimeline',
    inReadingOrder: true,
  },
  {
    id: 'recognition',
    descKey: 'descRecognition',
    segment: '/recognition',
    labelKey: 'recognitionHeading',
    navLabelKey: 'navRecognition',
    inReadingOrder: true,
  },
  {
    id: 'videos',
    descKey: 'descVideos',
    segment: '/videos',
    labelKey: 'videosHeading',
    navLabelKey: 'navVideos',
    inReadingOrder: true,
  },
  {
    id: 'family',
    descKey: 'descFamily',
    segment: '/family',
    labelKey: 'familyHeading',
    navLabelKey: 'navFamily',
    inReadingOrder: true,
  },
]

/** The routes the site offers: the nav, the home list and previous/next read
 *  these. A gated route (family, until FAMILY_PUBLIC) has a page but is not
 *  here. */
export function visibleRoutes(familyPublic?: boolean): Route[] {
  return allRoutes.filter((r) => !isGatedRoute(r.id, familyPublic))
}

export const routes: Route[] = visibleRoutes()

export const readingOrder = routes.filter((r) => r.inReadingOrder)

/** Absolute path for a route in a given locale. */
export function routePath(locale: Locale, id: RouteId): string {
  const route = allRoutes.find((r) => r.id === id)
  if (!route) throw new Error(`Unknown route id: ${id}`)
  const prefix = locale === 'en' ? '' : '/zh-hant'
  return `${prefix}${route.segment}` || '/'
}

/** The page before and after this one in the reading order. */
export function neighbors(id: RouteId): {
  previous: Route | null
  next: Route | null
} {
  const index = readingOrder.findIndex((r) => r.id === id)
  if (index === -1) return { previous: null, next: null }
  return {
    previous: index > 0 ? readingOrder[index - 1]! : null,
    next: index < readingOrder.length - 1 ? readingOrder[index + 1]! : null,
  }
}
