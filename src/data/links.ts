// External links shown under the Story ("Links" / 相關連結), and the one that
// also goes into structured data. All supplied by James Chang, 2026-12-07.
//
// Each URL was checked to return 200 that day. For Facebook and Instagram that
// proves little (both answer 200 for most paths), so that these profiles are
// his and the association's rests on the family's word, not on a fetch.
//
// Labels live in src/i18n/ui.ts; nothing here is locale text.

export const personalLinks = {
  /** Dr. Chang's own Facebook profile. Also schema.org `sameAs`. */
  facebook: 'https://www.facebook.com/sheng.chang.549',
} as const

/** A proper noun, kept in English on Chinese pages too, as the site does in
 *  every Chinese sentence (src/data/facts.ts header). Not in ui.ts, whose
 *  test rejects a Chinese value identical to the English one. */
export const acaName = 'Arcadia Chinese Association'

/** The Arcadia Chamber of Commerce's post for the 44th gala. Linked from the
 *  Story (src/content/story/*.md, which cannot import this, so
 *  tests/data/story.test.ts pins the same literal) and from the timeline. */
export const acaGalaPost = 'https://arcadiacachamber.org/arcadia-chinese-association-44th-annual-gala-is-december-6/'

export const acaLinks = {
  website: 'https://arcadiachineseassociation.org/',
  instagram: 'https://www.instagram.com/arcadia_chinese_association/',
  facebook: 'https://www.facebook.com/arcadiachineseassociation/',
  youtube: 'https://www.youtube.com/@arcadiachineseassociation700/featured',
} as const
