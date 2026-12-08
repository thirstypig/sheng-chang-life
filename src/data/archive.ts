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

  // Supplied by James Chang, 2026-12-07; facts.ts aca-honored-2026
  {
    id: "aca-44th-banquet-2026",
    kind: "photo",
    category: "recognition",
    en: "Dr. Chang receiving the Arcadia Chinese Association's Legacy of Leadership certificate as its founding president, 2026",
    zhHant: "張醫師於 2026 年獲 Arcadia Chinese Association 頒贈「Legacy of Leadership」創會會長證書",
    asset: "/archive/aca-44th-banquet-2026.jpg",
    caption: {
      en: "At the association's 44th annual banquet, December 6, 2026. The screen behind the stage reads “Dr. Sheng Chang — Founding President 1982”.",
      zhHant: "攝於該會第 44 屆年度晚宴，2026 年 12 月 6 日。台上螢幕寫著「Dr. Sheng Chang • 張勝雄 — Founding President 1982」。",
    },
    added: "2026-12-07",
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
  // Family gallery (83 photographs). No captions, names, places or dates were
  // supplied, so each carries only the neutral numbered label (familyPhotoLabel
  // in src/i18n/ui.ts). Hidden behind FAMILY_PUBLIC (src/data/flags.ts) until the
  // privacy review of the people pictured.
  {
    id: "family-001",
    kind: "photo",
    category: "family",
    en: "Family photo 1",
    zhHant: "家庭照片 1",
    asset: "/archive/family-001.jpg",
  },

  {
    id: "family-002",
    kind: "photo",
    category: "family",
    en: "Family photo 2",
    zhHant: "家庭照片 2",
    asset: "/archive/family-002.jpg",
  },

  {
    id: "family-003",
    kind: "photo",
    category: "family",
    en: "Family photo 3",
    zhHant: "家庭照片 3",
    asset: "/archive/family-003.jpg",
  },

  {
    id: "family-004",
    kind: "photo",
    category: "family",
    en: "Family photo 4",
    zhHant: "家庭照片 4",
    asset: "/archive/family-004.jpg",
  },

  {
    id: "family-005",
    kind: "photo",
    category: "family",
    en: "Family photo 5",
    zhHant: "家庭照片 5",
    asset: "/archive/family-005.jpg",
  },

  {
    id: "family-006",
    kind: "photo",
    category: "family",
    en: "Family photo 6",
    zhHant: "家庭照片 6",
    asset: "/archive/family-006.jpg",
  },

  {
    id: "family-007",
    kind: "photo",
    category: "family",
    en: "Family photo 7",
    zhHant: "家庭照片 7",
    asset: "/archive/family-007.jpg",
  },

  {
    id: "family-008",
    kind: "photo",
    category: "family",
    en: "Family photo 8",
    zhHant: "家庭照片 8",
    asset: "/archive/family-008.jpg",
  },

  {
    id: "family-009",
    kind: "photo",
    category: "family",
    en: "Family photo 9",
    zhHant: "家庭照片 9",
    asset: "/archive/family-009.jpg",
  },

  {
    id: "family-010",
    kind: "photo",
    category: "family",
    en: "Family photo 10",
    zhHant: "家庭照片 10",
    asset: "/archive/family-010.jpg",
  },

  {
    id: "family-011",
    kind: "photo",
    category: "family",
    en: "Family photo 11",
    zhHant: "家庭照片 11",
    asset: "/archive/family-011.jpg",
  },

  {
    id: "family-012",
    kind: "photo",
    category: "family",
    en: "Family photo 12",
    zhHant: "家庭照片 12",
    asset: "/archive/family-012.jpg",
  },

  {
    id: "family-013",
    kind: "photo",
    category: "family",
    en: "Family photo 13",
    zhHant: "家庭照片 13",
    asset: "/archive/family-013.jpg",
  },

  {
    id: "family-014",
    kind: "photo",
    category: "family",
    en: "Family photo 14",
    zhHant: "家庭照片 14",
    asset: "/archive/family-014.jpg",
  },

  {
    id: "family-015",
    kind: "photo",
    category: "family",
    en: "Family photo 15",
    zhHant: "家庭照片 15",
    asset: "/archive/family-015.jpg",
  },

  {
    id: "family-016",
    kind: "photo",
    category: "family",
    en: "Family photo 16",
    zhHant: "家庭照片 16",
    asset: "/archive/family-016.jpg",
  },

  {
    id: "family-017",
    kind: "photo",
    category: "family",
    en: "Family photo 17",
    zhHant: "家庭照片 17",
    asset: "/archive/family-017.jpg",
  },

  {
    id: "family-018",
    kind: "photo",
    category: "family",
    en: "Family photo 18",
    zhHant: "家庭照片 18",
    asset: "/archive/family-018.jpg",
  },

  {
    id: "family-019",
    kind: "photo",
    category: "family",
    en: "Family photo 19",
    zhHant: "家庭照片 19",
    asset: "/archive/family-019.jpg",
  },

  {
    id: "family-020",
    kind: "photo",
    category: "family",
    en: "Family photo 20",
    zhHant: "家庭照片 20",
    asset: "/archive/family-020.jpg",
  },

  {
    id: "family-021",
    kind: "photo",
    category: "family",
    en: "Family photo 21",
    zhHant: "家庭照片 21",
    asset: "/archive/family-021.jpg",
  },

  {
    id: "family-022",
    kind: "photo",
    category: "family",
    en: "Family photo 22",
    zhHant: "家庭照片 22",
    asset: "/archive/family-022.jpg",
  },

  {
    id: "family-023",
    kind: "photo",
    category: "family",
    en: "Family photo 23",
    zhHant: "家庭照片 23",
    asset: "/archive/family-023.jpg",
  },

  {
    id: "family-024",
    kind: "photo",
    category: "family",
    en: "Family photo 24",
    zhHant: "家庭照片 24",
    asset: "/archive/family-024.jpg",
  },

  {
    id: "family-025",
    kind: "photo",
    category: "family",
    en: "Family photo 25",
    zhHant: "家庭照片 25",
    asset: "/archive/family-025.jpg",
  },

  {
    id: "family-026",
    kind: "photo",
    category: "family",
    en: "Family photo 26",
    zhHant: "家庭照片 26",
    asset: "/archive/family-026.jpg",
  },

  {
    id: "family-027",
    kind: "photo",
    category: "family",
    en: "Family photo 27",
    zhHant: "家庭照片 27",
    asset: "/archive/family-027.jpg",
  },

  {
    id: "family-028",
    kind: "photo",
    category: "family",
    en: "Family photo 28",
    zhHant: "家庭照片 28",
    asset: "/archive/family-028.jpg",
  },

  {
    id: "family-029",
    kind: "photo",
    category: "family",
    en: "Family photo 29",
    zhHant: "家庭照片 29",
    asset: "/archive/family-029.jpg",
  },

  {
    id: "family-030",
    kind: "photo",
    category: "family",
    en: "Family photo 30",
    zhHant: "家庭照片 30",
    asset: "/archive/family-030.jpg",
  },

  {
    id: "family-031",
    kind: "photo",
    category: "family",
    en: "Family photo 31",
    zhHant: "家庭照片 31",
    asset: "/archive/family-031.jpg",
  },

  {
    id: "family-032",
    kind: "photo",
    category: "family",
    en: "Family photo 32",
    zhHant: "家庭照片 32",
    asset: "/archive/family-032.jpg",
  },

  {
    id: "family-033",
    kind: "photo",
    category: "family",
    en: "Family photo 33",
    zhHant: "家庭照片 33",
    asset: "/archive/family-033.jpg",
  },

  {
    id: "family-034",
    kind: "photo",
    category: "family",
    en: "Family photo 34",
    zhHant: "家庭照片 34",
    asset: "/archive/family-034.jpg",
  },

  {
    id: "family-035",
    kind: "photo",
    category: "family",
    en: "Family photo 35",
    zhHant: "家庭照片 35",
    asset: "/archive/family-035.jpg",
  },

  {
    id: "family-036",
    kind: "photo",
    category: "family",
    en: "Family photo 36",
    zhHant: "家庭照片 36",
    asset: "/archive/family-036.jpg",
  },

  {
    id: "family-037",
    kind: "photo",
    category: "family",
    en: "Family photo 37",
    zhHant: "家庭照片 37",
    asset: "/archive/family-037.jpg",
  },

  {
    id: "family-038",
    kind: "photo",
    category: "family",
    en: "Family photo 38",
    zhHant: "家庭照片 38",
    asset: "/archive/family-038.jpg",
  },

  {
    id: "family-039",
    kind: "photo",
    category: "family",
    en: "Family photo 39",
    zhHant: "家庭照片 39",
    asset: "/archive/family-039.jpg",
  },

  {
    id: "family-040",
    kind: "photo",
    category: "family",
    en: "Family photo 40",
    zhHant: "家庭照片 40",
    asset: "/archive/family-040.jpg",
  },

  {
    id: "family-041",
    kind: "photo",
    category: "family",
    en: "Family photo 41",
    zhHant: "家庭照片 41",
    asset: "/archive/family-041.jpg",
  },

  {
    id: "family-042",
    kind: "photo",
    category: "family",
    en: "Family photo 42",
    zhHant: "家庭照片 42",
    asset: "/archive/family-042.jpg",
  },

  {
    id: "family-043",
    kind: "photo",
    category: "family",
    en: "Family photo 43",
    zhHant: "家庭照片 43",
    asset: "/archive/family-043.jpg",
  },

  {
    id: "family-044",
    kind: "photo",
    category: "family",
    en: "Family photo 44",
    zhHant: "家庭照片 44",
    asset: "/archive/family-044.jpg",
  },

  {
    id: "family-045",
    kind: "photo",
    category: "family",
    en: "Family photo 45",
    zhHant: "家庭照片 45",
    asset: "/archive/family-045.jpg",
  },

  {
    id: "family-046",
    kind: "photo",
    category: "family",
    en: "Family photo 46",
    zhHant: "家庭照片 46",
    asset: "/archive/family-046.jpg",
  },

  {
    id: "family-047",
    kind: "photo",
    category: "family",
    en: "Family photo 47",
    zhHant: "家庭照片 47",
    asset: "/archive/family-047.jpg",
  },

  {
    id: "family-048",
    kind: "photo",
    category: "family",
    en: "Family photo 48",
    zhHant: "家庭照片 48",
    asset: "/archive/family-048.jpg",
  },

  {
    id: "family-051",
    kind: "photo",
    category: "family",
    en: "Family photo 49",
    zhHant: "家庭照片 49",
    asset: "/archive/family-051.jpg",
  },

  {
    id: "family-053",
    kind: "photo",
    category: "family",
    en: "Family photo 50",
    zhHant: "家庭照片 50",
    asset: "/archive/family-053.jpg",
  },

  {
    id: "family-054",
    kind: "photo",
    category: "family",
    en: "Family photo 51",
    zhHant: "家庭照片 51",
    asset: "/archive/family-054.jpg",
  },

  {
    id: "family-056",
    kind: "photo",
    category: "family",
    en: "Family photo 52",
    zhHant: "家庭照片 52",
    asset: "/archive/family-056.jpg",
  },

  {
    id: "family-057",
    kind: "photo",
    category: "family",
    en: "Family photo 53",
    zhHant: "家庭照片 53",
    asset: "/archive/family-057.jpg",
  },

  {
    id: "family-058",
    kind: "photo",
    category: "family",
    en: "Family photo 54",
    zhHant: "家庭照片 54",
    asset: "/archive/family-058.jpg",
  },

  {
    id: "family-059",
    kind: "photo",
    category: "family",
    en: "Family photo 55",
    zhHant: "家庭照片 55",
    asset: "/archive/family-059.jpg",
  },

  {
    id: "family-060",
    kind: "photo",
    category: "family",
    en: "Family photo 56",
    zhHant: "家庭照片 56",
    asset: "/archive/family-060.jpg",
  },

  {
    id: "family-061",
    kind: "photo",
    category: "family",
    en: "Family photo 57",
    zhHant: "家庭照片 57",
    asset: "/archive/family-061.jpg",
  },

  {
    id: "family-062",
    kind: "photo",
    category: "family",
    en: "Family photo 58",
    zhHant: "家庭照片 58",
    asset: "/archive/family-062.jpg",
  },

  {
    id: "family-064",
    kind: "photo",
    category: "family",
    en: "Family photo 59",
    zhHant: "家庭照片 59",
    asset: "/archive/family-064.jpg",
  },

  {
    id: "family-065",
    kind: "photo",
    category: "family",
    en: "Family photo 60",
    zhHant: "家庭照片 60",
    asset: "/archive/family-065.jpg",
  },

  {
    id: "family-066",
    kind: "photo",
    category: "family",
    en: "Family photo 61",
    zhHant: "家庭照片 61",
    asset: "/archive/family-066.jpg",
  },

  {
    id: "family-070",
    kind: "photo",
    category: "family",
    en: "Family photo 62",
    zhHant: "家庭照片 62",
    asset: "/archive/family-070.jpg",
  },

  {
    id: "family-071",
    kind: "photo",
    category: "family",
    en: "Family photo 63",
    zhHant: "家庭照片 63",
    asset: "/archive/family-071.jpg",
  },

  {
    id: "family-072",
    kind: "photo",
    category: "family",
    en: "Family photo 64",
    zhHant: "家庭照片 64",
    asset: "/archive/family-072.jpg",
  },

  {
    id: "family-074",
    kind: "photo",
    category: "family",
    en: "Family photo 65",
    zhHant: "家庭照片 65",
    asset: "/archive/family-074.jpg",
  },

  {
    id: "family-075",
    kind: "photo",
    category: "family",
    en: "Family photo 66",
    zhHant: "家庭照片 66",
    asset: "/archive/family-075.jpg",
  },

  {
    id: "family-076",
    kind: "photo",
    category: "family",
    en: "Family photo 67",
    zhHant: "家庭照片 67",
    asset: "/archive/family-076.jpg",
  },

  {
    id: "family-077",
    kind: "photo",
    category: "family",
    en: "Family photo 68",
    zhHant: "家庭照片 68",
    asset: "/archive/family-077.jpg",
  },

  {
    id: "family-078",
    kind: "photo",
    category: "family",
    en: "Family photo 69",
    zhHant: "家庭照片 69",
    asset: "/archive/family-078.jpg",
  },

  {
    id: "family-079",
    kind: "photo",
    category: "family",
    en: "Family photo 70",
    zhHant: "家庭照片 70",
    asset: "/archive/family-079.jpg",
  },

  {
    id: "family-080",
    kind: "photo",
    category: "family",
    en: "Family photo 71",
    zhHant: "家庭照片 71",
    asset: "/archive/family-080.jpg",
  },

  {
    id: "family-081",
    kind: "photo",
    category: "family",
    en: "Family photo 72",
    zhHant: "家庭照片 72",
    asset: "/archive/family-081.jpg",
  },

  {
    id: "family-082",
    kind: "photo",
    category: "family",
    en: "Family photo 73",
    zhHant: "家庭照片 73",
    asset: "/archive/family-082.jpg",
  },

  {
    id: "family-083",
    kind: "photo",
    category: "family",
    en: "Family photo 74",
    zhHant: "家庭照片 74",
    asset: "/archive/family-083.jpg",
  },

  {
    id: "family-084",
    kind: "photo",
    category: "family",
    en: "Family photo 75",
    zhHant: "家庭照片 75",
    asset: "/archive/family-084.jpg",
  },

  {
    id: "family-085",
    kind: "photo",
    category: "family",
    en: "Family photo 76",
    zhHant: "家庭照片 76",
    asset: "/archive/family-085.jpg",
  },

  {
    id: "family-086",
    kind: "photo",
    category: "family",
    en: "Family photo 77",
    zhHant: "家庭照片 77",
    asset: "/archive/family-086.jpg",
  },

  {
    id: "family-087",
    kind: "photo",
    category: "family",
    en: "Family photo 78",
    zhHant: "家庭照片 78",
    asset: "/archive/family-087.jpg",
  },

  {
    id: "family-088",
    kind: "photo",
    category: "family",
    en: "Family photo 79",
    zhHant: "家庭照片 79",
    asset: "/archive/family-088.jpg",
  },

  {
    id: "family-089",
    kind: "photo",
    category: "family",
    en: "Family photo 80",
    zhHant: "家庭照片 80",
    asset: "/archive/family-089.jpg",
  },

  {
    id: "family-090",
    kind: "photo",
    category: "family",
    en: "Family photo 81",
    zhHant: "家庭照片 81",
    asset: "/archive/family-090.jpg",
  },

  {
    id: "family-091",
    kind: "photo",
    category: "family",
    en: "Family photo 82",
    zhHant: "家庭照片 82",
    asset: "/archive/family-091.jpg",
  },

  {
    id: "family-092",
    kind: "photo",
    category: "family",
    en: "Family photo 83",
    zhHant: "家庭照片 83",
    asset: "/archive/family-092.jpg",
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
 *  photo from a category with its own page would open a viewer for a tile
 *  the archive lacks. */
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
