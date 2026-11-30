import { describe, expect, it } from 'vitest'
import {
  videos,
  videosByReach,
  sortByReach,
  watchUrl,
  thumbnailUrl,
  type Video,
} from '../../src/data/videos'
import { readFileSync } from 'node:fs'

// The list starts empty on the life site (Task 6 fills it), so ordering and
// url logic are exercised with fixtures; the data checks hold for whatever is
// added later.
const video = (id: string, over: Partial<Video> = {}): Video => ({
  id,
  youtubeId: id.padEnd(11, 'x').slice(0, 11),
  title: { en: id, zhHant: id },
  views: 10,
  viewsAsOf: '2026-11-30',
  ownChannel: true,
  ...over,
})

describe('the two gala videos', () => {
  // Both are from the September 26, 2026 Chinese American Museum gala, on
  // Min Mey Chang's YouTube channel (@minmeychang).
  it('are exactly the 2 gala entries', () => {
    expect(videos.map((v) => v.youtubeId).sort()).toEqual(['HglaC8tWmCY', 'xkZWHkp_KV4'])
  })

  it('each links to YouTube with a thumbnail, and has a title in both locales', () => {
    for (const v of videos) {
      expect(watchUrl(v), v.id).toBe(`https://www.youtube.com/watch?v=${v.youtubeId}`)
      expect(thumbnailUrl(v), v.id).toBe(`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`)
      expect(v.title.en.length, v.id).toBeGreaterThan(0)
      expect(v.title.zhHant.length, v.id).toBeGreaterThan(0)
      expect(v.title.zhHant, v.id).not.toBe(v.title.en)
    }
  })

  it('are not on the channel of the person they feature, and say whose it is', () => {
    for (const v of videos) {
      expect(v.ownChannel, v.id).toBe(false)
      expect(v.hostChannel, v.id).toBe('Min Mey Chang')
    }
  })

  it('invent no view counts', () => {
    // The practice site never published one and none was supplied.
    for (const v of videos) {
      expect(v.views, v.id).toBeUndefined()
      expect(v.viewsAsOf, v.id).toBeUndefined()
    }
  })

  it('render as thumbnail links, never an iframe', () => {
    const component = readFileSync('src/components/Videos.astro', 'utf8')
    expect(component).not.toMatch(/<iframe/i)
    expect(component).toMatch(/thumbnailUrl\(/)
    expect(component).toMatch(/watchUrl\(/)
    for (const page of ['src/pages/videos.astro', 'src/pages/zh-hant/videos.astro']) {
      const source = readFileSync(page, 'utf8')
      expect(source, page).not.toMatch(/<iframe/i)
      expect(source, page).toMatch(/<Videos\b/)
    }
  })
})

describe('videos data', () => {
  it('has unique ids and unique YouTube ids', () => {
    expect(new Set(videos.map((v) => v.id)).size).toBe(videos.length)
    expect(new Set(videos.map((v) => v.youtubeId)).size).toBe(videos.length)
  })

  it('every YouTube id is a real 11-character id', () => {
    // A truncated or mistyped id yields a dead link and a broken thumbnail,
    // and neither fails the build.
    for (const v of videos) {
      expect(v.youtubeId, `'${v.id}'`).toMatch(/^[A-Za-z0-9_-]{11}$/)
    }
  })

  it('pins are unique, so the pinned order is never a tie', () => {
    const pins = videos.flatMap((v) => (v.pin === undefined ? [] : [v.pin]))
    expect(new Set(pins).size).toBe(pins.length)
  })

  it('any video not on the owner channel names the channel it is on', () => {
    // Dropping the attribution would claim someone else's upload as the owner's.
    for (const v of videos) {
      if (v.ownChannel) continue
      expect(v.hostChannel, `'${v.id}' is not on the owner channel but names no host`).toBeTruthy()
    }
  })

  it('videos on the owner channel do not name a host', () => {
    for (const v of videos) {
      if (!v.ownChannel) continue
      expect(v.hostChannel, `'${v.id}' is on the owner channel but names a host`).toBeUndefined()
    }
  })

  it('every video carries the date its view count was taken', () => {
    // Counts are a snapshot. Without viewsAsOf the page implies live data.
    // A count must come with its date; a video with no count needs neither.
    for (const v of videos) {
      expect(v.views === undefined, `'${v.id}'`).toBe(v.viewsAsOf === undefined)
      if (v.views === undefined) continue
      expect(v.viewsAsOf, `'${v.id}'`).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      expect(v.views, `'${v.id}'`).toBeGreaterThan(0)
    }
  })

  it('videosByReach keeps every video', () => {
    expect(videosByReach).toHaveLength(videos.length)
  })
})

describe('sortByReach', () => {
  it('puts pinned videos first, in pin order', () => {
    const got = sortByReach([
      video('a', { views: 900 }),
      video('b', { pin: 2, views: 1 }),
      video('c', { pin: 1, views: 1 }),
      video('d', { views: 5000 }),
    ])
    expect(got.map((v) => v.id)).toEqual(['c', 'b', 'd', 'a'])
  })

  it('sorts the unpinned rest widest first, uncounted last, and loses nothing', () => {
    const input = [video('a', { views: 3 }), video('b', { views: 30 }), video('c', { views: 10 })]
    const got = sortByReach(input)
    expect(got.map((v) => v.id)).toEqual(['b', 'c', 'a'])
    expect(got).toHaveLength(input.length)
  })

  it('does not mutate its input', () => {
    // Dropping the spread would reorder the source array in place and silently
    // change any other consumer's order.
    const input = [video('a', { views: 3 }), video('b', { views: 30 })]
    sortByReach(input)
    expect(input.map((v) => v.id)).toEqual(['a', 'b'])
  })
})

describe('url construction', () => {
  it('builds a watch url from the id', () => {
    const v = video('abcdefghijk')
    expect(watchUrl(v)).toBe('https://www.youtube.com/watch?v=abcdefghijk')
  })

  it('builds an hqdefault thumbnail url', () => {
    // hqdefault exists for every video; maxresdefault frequently 404s.
    const v = video('abcdefghijk')
    expect(thumbnailUrl(v)).toBe('https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg')
  })
})
