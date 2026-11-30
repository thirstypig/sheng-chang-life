// Public accounts.
//
// LINKS ONLY — deliberately not embeds. A YouTube iframe adds roughly a
// megabyte of third-party JavaScript and reports every visitor to Google;
// Instagram's is heavier still and increasingly demands a login. This site
// currently ships zero JavaScript, and that is worth keeping. If embeds are
// wanted later, use a click-to-load facade against youtube-nocookie.com rather
// than a bare iframe.
//
// Nothing here is scraped or re-hosted. The owner owns this material; the proper
// route to the originals is the owner's own export (YouTube Studio, and Instagram →
// Settings → Your activity → Download your information), which preserves full
// resolution and timestamps.

export type MediaAccount = {
  id: string
  url: string
  en: string
  zhHant: string
  /** false until the owner confirms the account may be linked publicly. */
  confirmed: boolean
  note?: string
}

export const mediaAccounts: MediaAccount[] = []

/** Only accounts the owner has confirmed may be linked from the site. */
export const linkableAccounts = mediaAccounts.filter((a) => a.confirmed)
