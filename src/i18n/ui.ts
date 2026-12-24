// Chrome strings. Every key must exist in both locales with a distinct value —
// `npm test` fails the build otherwise.
//
// A missing key makes getTranslation() return the key itself, so a visitor sees
// the literal text `siteTagline`. A key left byte-identical to its English
// counterpart means an untranslated string shipped to a Chinese page. Both have
// happened on the sibling project; both are tested for here.

export const locales = ['en', 'zh-hant'] as const
export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'en'

/** Marks whether a locale's copy has been reviewed by a fluent reader.
 *  Unreviewed locales stay noindex regardless of ALLOW_INDEXING. */
export const reviewed: Record<Locale, boolean> = {
  en: true,
  // false: the Chinese copy has not had a fluent read (several sentence frames
  // are flagged for Dr. Chang in src/data/facts.ts and STATUS.md). While false,
  // zh-hant pages are noindex even with ALLOW_INDEXING=true, and stay out of
  // the sitemap (src/data/sitemap-filter.ts). Task 11 decides this before
  // indexing is turned on.
  'zh-hant': false,
}

export const localeNames: Record<Locale, string> = {
  en: 'English',
  'zh-hant': '正體中文',
}

export const htmlLang: Record<Locale, string> = {
  en: 'en',
  'zh-hant': 'zh-Hant',
}

export const ui = {
  en: {
    siteName: 'Sheng Chang',
    siteTagline: 'A personal site, published by his family.',
    skipToContent: 'Skip to content',
    publishedBy: 'Published by his family',
    analyticsNote: 'This site uses Google Analytics to count visits.',
    practiceLink: "Dr. Chang's medical practice →",
    practicePhone: 'Phone',
    'seal.label': 'Seal of Dr. Sheng Chang',
    archiveTitle: 'Archive',
    archiveAwaiting: 'Not yet supplied',
    lightboxClose: 'Close',
    lightboxPrev: 'Previous photo',
    lightboxNext: 'Next photo',
    lightboxPrevShort: 'Previous',
    lightboxNextShort: 'Next',
    share: 'Share this page',
    sharePhoto: 'Share this photo',
    linkCopied: 'Link copied',
    mediaHeading: 'Elsewhere',
    textSmaller: 'Smaller text',
    textLarger: 'Larger text',
    navLabel: 'Pages',
    navHome: 'Home',
    // Short forms for the top bar. Page headings keep the full wording, which
    // can be too long in a nav row that must also hold the controls.
    navStory: 'Story',
    navTimeline: 'Timeline',
    navRecognition: 'Recognition',
    navVideos: 'Videos',
    navFamily: 'Family',
    themeToggle: 'Switch between light and dark',
    homeIntro: 'The life and work of Sheng Chang, M.D., published by his family.',
    descHome: 'The life and work of Sheng Chang (張勝雄), published by his family.',
    descStory: 'The story of Sheng Chang (張勝雄).',
    descTimeline: 'A timeline of the life of Sheng Chang (張勝雄).',
    descRecognition: 'Certificates and photographs from the community involvement of Sheng Chang (張勝雄).',
    descVideos: 'Videos of Sheng Chang (張勝雄) from the 2026 Chinese American Museum Historymakers Awards Gala.',
    descFamily: 'Family photographs of Sheng Chang (張勝雄).',
    storyHeading: 'His story',
    linksHeading: 'Links',
    linkPersonalFacebook: 'Dr. Chang on Facebook',
    acaName: 'Arcadia Chinese Association',
    linkWebsite: 'Website',
    timelineHeading: 'Timeline',
    recognitionHeading: 'Recognition',
    recognitionLede:
      "A selection of certificates and photographs from Dr. Chang's community involvement.",
    videosHeading: 'Videos',
    videosLede: 'Each video opens on YouTube.',
    familyHeading: 'Family',
    // The only label a family photograph carries: no names, places or dates
    // were supplied. {n} is the photo's position, from 1.
    familyPhotoLabel: 'Family photo {n}',
    viewsLabel: 'views',
    // {channel} is the uploader's channel name, rendered in its own language.
    onChannel: "on {channel}'s YouTube channel",
    // Shown in place of a thumbnail when a video's own thumbnail is not used.
    // {time} is m:ss.
    watchFrom: 'Watch from {time}',
  },
  'zh-hant': {
    siteName: '張勝雄',
    siteTagline: '由家人建置的個人網站。',
    skipToContent: '跳至主要內容',
    publishedBy: '由家人建置',
    analyticsNote: '本網站使用 Google Analytics 統計造訪人次。',
    practiceLink: '張醫師的診所 →',
    practicePhone: '電話',
    'seal.label': '張勝雄醫師印',
    archiveTitle: '影像紀錄',
    archiveAwaiting: '尚未提供',
    lightboxClose: '關閉',
    lightboxPrev: '上一張',
    lightboxNext: '下一張',
    lightboxPrevShort: '上一張',
    lightboxNextShort: '下一張',
    share: '分享此頁',
    sharePhoto: '分享這張照片',
    linkCopied: '已複製連結',
    mediaHeading: '其他平台',
    textSmaller: '縮小字級',
    textLarger: '放大字級',
    navLabel: '頁面',
    navHome: '首頁',
    navStory: '故事',
    navTimeline: '年表',
    navRecognition: '榮譽',
    navVideos: '影片',
    navFamily: '家庭',
    themeToggle: '切換深淺色',
    homeIntro: '張勝雄醫師的生平與事蹟，由家人建置。',
    descHome: '張勝雄的生平與事蹟，由家人建置。',
    descStory: '張勝雄的故事。',
    descTimeline: '張勝雄的生平年表。',
    descRecognition: '張勝雄參與社區服務期間所獲頒的獎狀，以及活動照片。',
    descVideos: '張勝雄於華美博物館 2026 年歷史締造者頒獎典禮的影片。',
    descFamily: '張勝雄的家庭照片。',
    storyHeading: '他的故事',
    linksHeading: '相關連結',
    linkPersonalFacebook: '張醫師的 Facebook',
    acaName: '亞凱迪亞華人協會',
    linkWebsite: '官方網站',
    timelineHeading: '年表',
    recognitionHeading: '榮譽與表彰',
    recognitionLede: '精選張醫師參與社區服務期間所獲頒的獎狀，以及活動照片。',
    videosHeading: '影片',
    videosLede: '點選影片後，將在 YouTube 開啟。',
    familyHeading: '家庭',
    familyPhotoLabel: '家庭照片 {n}',
    viewsLabel: '次觀看',
    onChannel: '{channel} 的 YouTube 頻道',
    watchFrom: '從 {time} 開始觀看',
  },
} as const

export type UiKey = keyof (typeof ui)['en']

export function getTranslation(locale: Locale, key: UiKey): string {
  const value = ui[locale]?.[key]
  if (value) return value
  // Fall back to English rather than rendering `undefined`, but this is a bug —
  // the locale-coverage test exists to stop it reaching production.
  return ui.en[key] ?? key
}

/** The name in both scripts, for places that must not depend on the page's
 *  locale (og:site_name, structured data). One source: the siteName keys. */
export function bilingualSiteName(): string {
  return `${ui.en.siteName} ${ui['zh-hant'].siteName}`
}

/** Path to the same page in the other locale. */
export function alternatePath(locale: Locale, path: string): string {
  const clean = path.replace(/^\/zh-hant/, '') || '/'
  return locale === 'en' ? `/zh-hant${clean === '/' ? '' : clean}` : clean
}

/** What goes between the site name and a caption in a shared message. */
export function photoSharePrefix(locale: Locale): string {
  return getTranslation(locale, 'siteName') + (locale === 'en' ? ': ' : '：')
}

/** Message text for sharing a photo: the site name, then the caption. Messages and
 *  LINE often drop the share sheet's title, so without the name a recipient
 *  gets a description of nobody in particular. */
export function photoShareText(locale: Locale, caption: string, credit = ''): string {
  // The credit is a condition of use for some photographs, so it rides along.
  // Archive.astro joins the same way in the browser.
  const text = [caption.trim(), credit.trim()].filter(Boolean).join(' ')
  return text ? photoSharePrefix(locale) + text : getTranslation(locale, 'siteName')
}
