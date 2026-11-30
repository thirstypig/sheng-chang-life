import type { RouteId } from '../i18n/routes'

// The photo and document archive.
//
// Entries may exist WITHOUT an asset. An entry whose `asset` is undefined
// renders as a labeled placeholder tile, so the archive's shape is visible and
// reviewable before any scanning or exporting has happened. This is deliberate:
// it lets the family see what is being asked for, and point at gaps.
//
// BEFORE adding an `asset`, both gates in the spec must be cleared:
//   1. EXIF — phone photographs carry GPS coordinates. Verify the built output,
//      do not trust the image pipeline's defaults.
//   2. Documents — award certificates and the 2001 appointment letter carry a
//      home address, a phone number and a handwritten signature. Crop or redact
//      signatures and addresses BEFORE the file enters public/.
//
// Originals live in src-photos/ and src-documents/, both gitignored. This repo
// is public. Only derived, reviewed, web-sized assets are committed.

export type ArchiveKind = 'photo' | 'document'

export type ArchiveCategory = 'recognition' | 'family'

export const archiveCategoryOrder: ArchiveCategory[] = ['recognition', 'family']

/** Categories shown on a page of their own instead of in the archive, and the
 *  route of that page. Recognition has its own page; family is the archive
 *  page. Keep a category in archiveCategoryOrder even when it is listed here,
 *  or the admin editor stops listing it. */
export const categoryPages: Partial<Record<ArchiveCategory, RouteId>> = {
  recognition: 'recognition',
}

/** The categories the archive page shows, in order. */
export const archivePageCategories: ArchiveCategory[] = archiveCategoryOrder.filter(
  (c) => !(c in categoryPages),
)

export const archiveCategoryLabels: Record<ArchiveCategory, { en: string; zhHant: string }> = {
  recognition: { en: 'Recognition', zhHant: '榮譽與表彰' },
  family: { en: 'Family', zhHant: '家庭' },
}

export type ArchiveItem = {
  id: string
  kind: ArchiveKind
  /** Which section of the archive this belongs to. One category per item —
   *  many photos could fit two, but a second axis (tags) buys browsability
   *  nobody asked for at this scale. Pick the dominant subject. */
  category: ArchiveCategory
  /** Decade bucket for grouping, e.g. 1980. Absent when the photograph cannot
   *  be dated: the recognition photographs are shown in a curated order, not
   *  by decade, and guessing a decade would invent a date. */
  decade?: number
  en: string
  zhHant: string
  /** Path under public/. Undefined means "not yet supplied" — renders as a placeholder. */
  asset?: string
  /** What is needed to fill this in. Shown only in the placeholder state. */
  needs?: { en: string; zhHant: string }
  /** A sentence of context under the image. `en`/`zhHant` stay the short label
   *  and the alt text; this is what a reader who does not recognise anyone in
   *  the photograph needs in order to understand what they are looking at.
   *
   *  NO DATE unless the artifact itself carries one, or something in it fixes
   *  the year — where that happens the caption gives the reasoning, not just
   *  the answer. Otherwise the caption simply says nothing about when: the
   *  family supplied these on 2026-08-20 without dates, and saying "undated"
   *  told a reader only that we had nothing, which they could already see.
   *  The `decade` field is an inference and is not presented as fact. */
  caption?: { en: string; zhHant: string }
  /** Who must be credited, shown under the caption and in the viewer. Only the
   *  three Arcadia History Collection photographs carry one: permission to use
   *  them is conditional on it. Listed in EDITABLE_KEYS
   *  (scripts/admin/archive-io.mjs), or the editor deletes it on save. */
  credit?: { en: string; zhHant: string }
  /** ISO date the item was added to the site, for the "Recently added" row.
   *  Set it on new additions from 2026-09-28 onward; older items leave it
   *  unset and simply never appear in that row. This is the date the SITE
   *  gained the item, not the date of the photograph, which is `decade`'s job. */
  added?: string
}

// Comments between entries are safe: the local admin editor
// (scripts/admin/archive-io.mjs) keeps a comment with the entry below it,
// through edits and reorders. A comment INSIDE an entry is not safe to edit
// around: the editor refuses to save a change to that entry until the comment
// is moved above it. Context a reader needs belongs in the caption either way.
export const archive: ArchiveItem[] = [

  // communityPhotos.photo5 on shengchangmd.com
  {
    id: "banquet-speech-1987",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang speaking at a Chinese community banquet, 1987",
    zhHant: "張醫師於1987年在僑界宴會上致詞",
    asset: "/archive/banquet-speech-1987.jpg",
  },

  // communityPhotos.photo2 on shengchangmd.com
  {
    id: "la-county-commendation-1988",
    kind: "photo",
    category: "recognition",
    en: "County of Los Angeles Commendation to Dr. Sheng H. Chang as founding president of the Arcadia Chinese Association, 1988",
    zhHant: "洛杉磯郡政府於1988年頒發張勝雄醫師褒揚狀，表彰其擔任 Arcadia Chinese Association 創會會長之貢獻",
    asset: "/archive/la-county-commendation-1988.jpg",
  },

  // communityPhotos.photo14 on shengchangmd.com
  {
    id: "speech-arcadia-new-year",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang speaking at an Arcadia Chinese Association and Chinese School Lunar New Year celebration",
    zhHant: "張醫師於 Arcadia 華人聯誼會暨中文學校慶祝新春聯歡晚會上致詞",
    asset: "/archive/speech-arcadia-new-year.jpg",
  },

  // communityPhotos.photo11 on shengchangmd.com
  {
    id: "city-council-chambers-1",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang in the Arcadia City Council chambers",
    zhHant: "張醫師於 Arcadia 市議會會議室",
    asset: "/archive/city-council-chambers-1.jpg",
    credit: {
      en: "Courtesy of the Arcadia Public Library, Arcadia History Collection",
      zhHant: "照片由 Arcadia 公共圖書館提供（Arcadia History Collection）",
    },
  },

  // communityPhotos.photo12 on shengchangmd.com
  {
    id: "city-council-chambers-2",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang at a City Council meeting table in the Arcadia City Council chambers",
    zhHant: "張醫師於 Arcadia 市議會會議桌前",
    asset: "/archive/city-council-chambers-2.jpg",
    credit: {
      en: "Courtesy of the Arcadia Public Library, Arcadia History Collection",
      zhHant: "照片由 Arcadia 公共圖書館提供（Arcadia History Collection）",
    },
  },

  // communityPhotos.photo10 on shengchangmd.com
  {
    id: "library-groundbreaking",
    kind: "photo",
    category: "recognition",
    en: "Groundbreaking for the Arcadia Public Library renovation and addition, with Dr. Chang listed as a City Council member",
    zhHant: "Arcadia 公共圖書館擴建動土典禮看板，看板上列出張醫師為市議員之一",
    asset: "/archive/library-groundbreaking.jpg",
    credit: {
      en: "Courtesy of the Arcadia Public Library, Arcadia History Collection",
      zhHant: "照片由 Arcadia 公共圖書館提供（Arcadia History Collection）",
    },
  },

  // communityPhotos.photo9 on shengchangmd.com
  {
    id: "police-hq-groundbreaking",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang at the groundbreaking for the Arcadia Police Department, with the City of Arcadia City Council",
    zhHant: "張醫師與 Arcadia 市議會出席 Arcadia 警察總部動土典禮",
    asset: "/archive/police-hq-groundbreaking.jpg",
  },

  // communityPhotos.photo1 on shengchangmd.com
  {
    id: "congressional-proclamation-1988",
    kind: "photo",
    category: "recognition",
    en: "Congressional Proclamation of Excellence, Achievement and Commitment presented to Dr. Sheng H. Chang, November 4, 1988",
    zhHant: "美國國會眾議院於1988年11月4日頒發張勝雄醫師傑出成就與貢獻褒揚狀",
    asset: "/archive/congressional-proclamation-1988.jpg",
  },

  // communityPhotos.photo3 on shengchangmd.com
  {
    id: "certificate-of-commendation-1988",
    kind: "photo",
    category: "recognition",
    en: "Certificate of Commendation presented to Dr. Sheng H. Chang, 1988",
    zhHant: "1988年頒發張勝雄醫師之褒揚狀",
    asset: "/archive/certificate-of-commendation-1988.jpg",
  },

  // communityPhotos.photo15 on shengchangmd.com
  {
    id: "speech-ntu-alumni",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang speaking at a Southern California National Taiwan University Medical Alumni Association Lunar New Year celebration",
    zhHant: "張醫師於南加州台大醫學院校友會慶祝新春聯歡晚會上致詞",
    asset: "/archive/speech-ntu-alumni.jpg",
  },

  // communityPhotos.photo4 on shengchangmd.com
  {
    id: "alumni-certificate-2005",
    kind: "photo",
    category: "recognition",
    en: "Certificate of Appreciation from the Alumni Association of Tainan First High School of Southern California, 2005",
    zhHant: "2005年南加州台南一中校友會頒發張勝雄醫師感謝狀",
    asset: "/archive/alumni-certificate-2005.jpg",
  },

  // communityPhotos.photo6 on shengchangmd.com
  {
    id: "welcome-delegation",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang at a welcome reception for overseas Chinese community leaders",
    zhHant: "張醫師出席歡迎僑團首長回國致敬活動",
    asset: "/archive/welcome-delegation.jpg",
  },

  // communityPhotos.photo7 on shengchangmd.com
  {
    id: "plaque-presentation-1989",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang presenting a plaque at a community event, 1989",
    zhHant: "張醫師於1989年在社區活動中頒發獎牌",
    asset: "/archive/plaque-presentation-1989.jpg",
  },

  // communityPhotos.photo8 on shengchangmd.com
  {
    id: "culture-symposium",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang speaking at a Chinese culture and education symposium",
    zhHant: "張醫師於中華文化推廣中心文教育研討會上致詞",
    asset: "/archive/culture-symposium.jpg",
  },

  // communityPhotos.photo13 on shengchangmd.com
  {
    id: "press-clipping-culture-center",
    kind: "photo",
    category: "recognition",
    en: "Newspaper clipping of Dr. Chang receiving a plaque as director of the Southern California Chinese Culture Promotion Center",
    zhHant: "報紙剪報：張醫師以南加州中華文化推廣中心主任身分獲頒獎牌",
    asset: "/archive/press-clipping-culture-center.jpg",
  },

  // communityPhotos.photo16 on shengchangmd.com
  {
    id: "press-clipping-doctor-helps-immigrants",
    kind: "photo",
    category: "recognition",
    en: "Newspaper clipping, \"Doctor helps immigrants adjust,\" on Dr. Chang's influence in Arcadia's Asian community",
    zhHant: "報紙剪報〈Doctor helps immigrants adjust〉，報導張醫師對 Arcadia 亞裔社區的影響",
    asset: "/archive/press-clipping-doctor-helps-immigrants.jpg",
  },

  // communityPhotos.photo17 on shengchangmd.com
  {
    id: "press-clipping-aauw",
    kind: "photo",
    category: "recognition",
    en: "Newspaper clipping, \"AAUW features noted Chinese leader,\" featuring Mrs. Mey Chang as a speaker on Chinese culture",
    zhHant: "報紙剪報〈AAUW features noted Chinese leader〉，報導張夫人 Mey Chang 主講中華文化講座",
    asset: "/archive/press-clipping-aauw.jpg",
  },

  // communityPhotos.photo18 on shengchangmd.com
  {
    id: "welcome-delegation-forestry-1998",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang speaking at a banquet welcoming a visiting Inner Mongolia government forestry delegation, January 1998",
    zhHant: "張醫師於1998年1月出席歡迎內蒙古自治區政府林業考察團訪美的宴會並致詞",
    asset: "/archive/welcome-delegation-forestry-1998.jpg",
  },

  // communityPhotos.photo19 on shengchangmd.com
  {
    id: "chamber-commerce-council-1998",
    kind: "photo",
    category: "recognition",
    en: "Arcadia Chamber of Commerce plaque recognizing Dr. Chang's first term on the Arcadia City Council, 1994-1998",
    zhHant: "Arcadia 商會頒發獎牌，表彰張醫師首任 Arcadia 市議員任期（1994年至1998年）",
    asset: "/archive/chamber-commerce-council-1998.jpg",
  },

  // communityPhotos.photo20 on shengchangmd.com
  {
    id: "chamber-commerce-mayor-2003",
    kind: "photo",
    category: "recognition",
    en: "Arcadia Chamber of Commerce plaque recognizing Dr. Chang's service as Mayor during Arcadia's Centennial Year, 2003",
    zhHant: "Arcadia 商會頒發獎牌，表彰張醫師於 Arcadia 建市百週年（2003年）擔任市長之貢獻",
    asset: "/archive/chamber-commerce-mayor-2003.jpg",
  },

  // communityPhotos.photo21 on shengchangmd.com
  {
    id: "chamber-commerce-council-2004",
    kind: "photo",
    category: "recognition",
    en: "Arcadia Chamber of Commerce plaque recognizing Dr. Chang's second term on the Arcadia City Council, 2000-2004",
    zhHant: "Arcadia 商會頒發獎牌，表彰張醫師第二任 Arcadia 市議員任期（2000年至2004年）",
    asset: "/archive/chamber-commerce-council-2004.jpg",
  },

  // communityPhotos.photo22 on shengchangmd.com
  {
    id: "mayor-gavel-plaque-2003",
    kind: "photo",
    category: "recognition",
    en: "Gavel plaque presented to Dr. Chang in recognition of his service as Mayor of Arcadia, April-July 2003",
    zhHant: "Arcadia 市議會頒發議事槌獎牌予張醫師，表彰其於2003年4月至7月擔任市長之貢獻",
    asset: "/archive/mayor-gavel-plaque-2003.jpg",
  },
]

export const archiveDecades = [
  ...new Set(archive.flatMap((i) => (i.decade === undefined ? [] : [i.decade]))),
].sort((a, b) => a - b)

export const suppliedItems = archive.filter((i) => i.asset)
export const placeholderItems = archive.filter((i) => !i.asset)

/** How many items the "Recently added" row shows at most. */
export const RECENT_LIMIT = 8

/** The newest additions to the site, newest first. Relative to the newest
 *  `added` date in the data, never to the build date, so the row cannot empty
 *  itself out on some later deploy just because time passed. Ties keep file
 *  order, which is already the page's order. Archive-page items only: a
 *  calligraphy photo here would open a viewer for a tile the page lacks. */
export function recentlyAdded(items: ArchiveItem[] = archive): ArchiveItem[] {
  return items
    .filter((i) => i.asset && i.added && archivePageCategories.includes(i.category))
    .sort((a, b) => (b.added! < a.added! ? -1 : b.added! > a.added! ? 1 : 0))
    .slice(0, RECENT_LIMIT)
}

export type ArchiveSection = {
  category: ArchiveCategory
  items: ArchiveItem[]
  /** Decades present in the section. Undated items still belong to it. */
  decades: number[]
}

/** Category first, decade second. At 140+ items a single chronological list
 *  buries a family snapshot between a newspaper clipping and a cruise photo;
 *  grouping by subject first, then by decade within it, keeps each section
 *  legible while still reading oldest-to-newest within a topic.
 *
 *  Extracted from Archive.astro so the grouping logic — category order,
 *  decade dedup/sort, empty-category exclusion — is unit-testable without a
 *  component-rendering harness this project doesn't otherwise use. */
export function buildArchiveSections(items: ArchiveItem[] = archive): ArchiveSection[] {
  return archivePageCategories
    .map((category) => {
      const categoryItems = items.filter((item) => item.category === category)
      const decades = [
        ...new Set(categoryItems.flatMap((i) => (i.decade === undefined ? [] : [i.decade]))),
      ].sort((a, b) => a - b)
      return { category, items: categoryItems, decades }
    })
    .filter((s) => s.items.length > 0)
}

/** One category's items, in file order (which is already decade order). */
export function itemsForCategory(category: ArchiveCategory): ArchiveItem[] {
  return archive.filter((i) => i.category === category)
}

/** Entries also shown on another category's page, after that page's own
 *  items. The entry keeps its one category (its home page, and where old
 *  /archive#<id> links redirect); this only adds a second appearance. Kept
 *  here rather than as a field on the entry because the local admin editor
 *  writes back only the fields it knows, and would drop one. */
export const alsoShownOn: Partial<Record<ArchiveCategory, string[]>> = {}

/** Everything a category's page shows: its own items, then any extras. */
export function itemsForPage(category: ArchiveCategory): ArchiveItem[] {
  const extras = (alsoShownOn[category] ?? []).map((id) => {
    const item = archive.find((i) => i.id === id)
    if (!item) throw new Error(`alsoShownOn.${category}: no archive entry '${id}'`)
    return item
  })
  return [...itemsForCategory(category), ...extras]
}

/** True when a caption opens by restating its own title ("Crab fishing" /
 *  "Crab fishing, with a landing net…"). The page then shows the caption
 *  alone rather than the same words twice. Captions are not edited to fix
 *  this, because share text is the caption and must make sense on its own. */
export function captionRepeatsTitle(title: string, caption: string): boolean {
  const t = title.trim().toLowerCase()
  return t.length > 0 && caption.trim().toLowerCase().startsWith(t)
}
