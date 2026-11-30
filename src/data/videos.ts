// Selected videos, ordered by reach — except for a few pinned ahead of it.
//
// LINKS, NOT EMBEDS. A YouTube iframe adds roughly a megabyte of third-party
// JavaScript and reports every visitor to Google. This site ships zero JS. If
// embeds are ever wanted, use a click-to-load facade against
// youtube-nocookie.com rather than a bare iframe.
//
// View counts are a snapshot, not live data — labeled with `viewsAsOf` so the
// site never implies a freshness it does not have. Re-check before quoting them
// anywhere that matters.
//
// Every entry's channel must be verified before it is added.

export type Video = {
  id: string
  /** YouTube video id. */
  youtubeId: string
  title: string
  /** Approximate views at the time of verification. */
  views: number
  viewsAsOf: string
  /** True when the video lives on the owner's own channel. */
  ownChannel: boolean
  /** Channel title, when it is not the owner's. */
  hostChannel?: string
  /**
   * Pinned ahead of the reach order, lowest first. For videos whose place on
   * the page should not depend on a view count: a video the owner wants
   * first, or one uploaded with 1 view that would otherwise sort to the bottom.
   */
  pin?: number
  note?: string
}

export const videos: Video[] = []

/** Pinned videos first (by `pin`), then the rest by reach, widest first.
 *  Takes the list as an argument so tests can exercise the ordering with
 *  fixtures while `videos` is empty. */
export const sortByReach = (list: Video[]): Video[] =>
  [...list].sort((a, b) => {
    if (a.pin !== undefined || b.pin !== undefined) {
      // A pinned video always precedes an unpinned one.
      return (a.pin ?? Number.MAX_SAFE_INTEGER) - (b.pin ?? Number.MAX_SAFE_INTEGER)
    }
    return b.views - a.views
  })

export const videosByReach = sortByReach(videos)

export const watchUrl = (v: Video) => `https://www.youtube.com/watch?v=${v.youtubeId}`

/** Thumbnail, served by YouTube.
 *
 * Hotlinked rather than copied into public/. Two reasons: copying the
 * thumbnail of a video on someone else's channel reproduces their content,
 * and a hotlinked thumbnail stays correct if the uploader changes it.
 *
 * The cost is a third-party request to Google — the only one on this site.
 * Mitigated with referrerpolicy="no-referrer" at the img tag, so Google
 * learns that a thumbnail was fetched but not which page fetched it.
 *
 * hqdefault always exists for every video; maxresdefault frequently 404s.
 */
export const thumbnailUrl = (v: Video) =>
  `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`
