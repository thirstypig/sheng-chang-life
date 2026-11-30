import { describe, expect, it } from 'vitest'
import { photoShareText } from '../../src/i18n/ui'

// Messages and LINE often drop the share sheet's `title`, so the message text
// is all a recipient may see besides the link. It must say whose photo it is
// (carried over from the sibling site).
describe('photoShareText', () => {
  it('leads with the site name in English, colon and space', () => {
    expect(photoShareText('en', 'Writing at a table.')).toBe(
      'Sheng Chang: Writing at a table.',
    )
  })

  it('leads with the site name in Chinese, full-width colon, no space', () => {
    expect(photoShareText('zh-hant', '坐在桌前寫字。')).toBe('張勝雄：坐在桌前寫字。')
  })

  it('is just the site name when there is no caption', () => {
    expect(photoShareText('en', '')).toBe('Sheng Chang')
    expect(photoShareText('zh-hant', '   ')).toBe('張勝雄')
  })
})
