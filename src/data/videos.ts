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
//
// Both entries are from the September 26, 2026 Chinese American Museum gala and
// live on Min Mey Chang's YouTube channel (@minmeychang): footage and the
// honoree video. Titles and ids are copied from shengchangmd.com, where they
// are already live. No view count was supplied and none is invented, so
// `views` is absent and the page shows no badge.

export type Video = {
  id: string
  /** YouTube video id. */
  youtubeId: string
  title: { en: string; zhHant: string }
  /** Approximate views at the time of verification. Absent when none was
   *  supplied; the page then shows no count rather than a made-up one. */
  views?: number
  /** Required with `views`, absent without it. */
  viewsAsOf?: string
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

export const videos: Video[] = [
  {
    id: 'historymakers-2026-gala',
    youtubeId: 'HglaC8tWmCY',
    title: {
      en: "Dr. and Mrs. Chang honored at the Chinese American Museum's 2026 Historymakers Awards Gala",
      zhHant: '張醫師與夫人於華美博物館 2026 年歷史締造者頒獎典禮獲獎',
    },
    ownChannel: false,
    hostChannel: 'Min Mey Chang',
    pin: 1,
  },
  {
    id: 'historymakers-2026-honoree-video',
    youtubeId: 'xkZWHkp_KV4',
    title: {
      en: "Dr. and Mrs. Chang's honoree video for the museum's 2026 Historymakers Awards Gala",
      zhHant: '華美博物館 2026 年歷史締造者頒獎典禮：張醫師與夫人的獲獎者介紹影片',
    },
    ownChannel: false,
    hostChannel: 'Min Mey Chang',
    pin: 2,
  },
]

/** Pinned videos first (by `pin`), then the rest by reach, widest first.
 *  Takes the list as an argument so tests can exercise the ordering with
 *  fixtures while `videos` is empty. */
export const sortByReach = (list: Video[]): Video[] =>
  [...list].sort((a, b) => {
    if (a.pin !== undefined || b.pin !== undefined) {
      // A pinned video always precedes an unpinned one.
      return (a.pin ?? Number.MAX_SAFE_INTEGER) - (b.pin ?? Number.MAX_SAFE_INTEGER)
    }
    return (b.views ?? 0) - (a.views ?? 0)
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
