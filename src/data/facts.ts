// Single source of truth for every factual claim the site makes.
//
// RULE: nothing with status 'unverified' may render. This exists because the
// sibling project shengchangmd shipped an invented Chinese name, an invented
// insurance list and a fabricated Google Maps URL — all of which typechecked
// and built cleanly.
//
//   'confirmed'  — primary source on file; `source` names it
//   'family'     — stated directly by Sheng Chang or his family; `source` dates it
//   'unverified' — drafted but unchecked. DOES NOT RENDER.
//
// ---------------------------------------------------------------------------
// WHY UNVERIFIED CLAIMS ARE NOT IN THIS FILE
//
// This repository is PUBLIC. Unverified claims are drafted assertions about a
// living private person who has not yet reviewed them — and the `noindex` gate
// only covers the rendered site, not the repo, which GitHub indexes and serves
// publicly. Keeping them here would publish exactly the material the review
// gate exists to withhold.
//
// They live in `facts.pending.ts`, which is gitignored. The loader below treats
// a missing pending file as "nothing pending", so the build works for anyone
// who clones this repo without it.
// ---------------------------------------------------------------------------

export type FactStatus = 'confirmed' | 'family' | 'unverified'

export type Fact = {
  id: string
  en: string
  zhHant: string
  status: FactStatus
  /** URL of the primary source, or "confirmed by <who>, YYYY-MM-DD". */
  source?: string
  note?: string
}

/** Verified claims. Safe to render, safe to publish. Every entry needs a
 *  `source`, and a 'confirmed' source leads with a document.
 *
 *  The ids are an interface: pages and timeline entries (Task 4) look facts up
 *  by id, and tests/data/wording.test.ts pins the list.
 *
 *  Four facts are shared with minmeychang.com (aca-founded-1982, council-terms,
 *  mayor-2003, historymakers-2026). Both sites keep their own copy, and each
 *  copy's `source` names the other. Neither cites shengchangmd.com's About page:
 *  that content is due to leave the practice site, so the sources below name
 *  the underlying documents instead.
 *
 *  Chinese wording comes from existing zh-Hant copy (shengchangmd's zh-hant
 *  About page and locales.ts, minmeychang's facts) wherever one exists. "Arcadia"
 *  and "Arcadia Chinese Association" stay in English inside Chinese sentences,
 *  as on shengchangmd: the association's own site prints its Chinese name as
 *  阿卡迪亚華人协会 (mixed script, checked 2026-11-30) while minmeychang uses
 *  亞凱迪亞華人協會. The association's own 2026 gala flyer prints 亞凱迪亞華人協會
 *  (see aca-honored-2026); the English name stays in Chinese sentences here
 *  until the family decides otherwise. */
export const confirmedFacts: Fact[] = [
  {
    id: 'chinese-name',
    en: 'Sheng Chang',
    zhHant: '張勝雄',
    status: 'confirmed',
    source:
      'World Journal 世界日報, 2026-09-16: "本屆「呂國芳博士終身成就獎」由醫師張勝雄與妻子張馬敏妹獲得" — https://www.worldjournal.com/wj/story/121359/9757656 | Sing Tao Daily 星島日報, 2026-09-12: "張勝雄醫生與夫人張馬敏妹獲頒「呂國芳博士終身成就獎」" — https://www.singtaousa.com/2026/09/12/news/usa/chinese-american-museum-honors/ | The rendering 張勝雄 was confirmed as acceptable by the shengchangmd site owner, 2026-07-29 (shengchangmd CLAUDE.md, "Doctor\'s Chinese name").',
    note: 'The two newspaper quotations are copied from minmeychang\'s facts.ts (historymakers-lifetime-achievement); they were not re-fetched in this session. shengchangmd\'s first scaffold shipped an invented Chinese name for him, which is why tests/data/wording.test.ts pins this one.',
  },
  {
    id: 'ntu-md',
    en: 'Graduated from National Taiwan University College of Medicine in 1967.',
    zhHant: '1967 年畢業於國立臺灣大學醫學院。',
    status: 'confirmed',
    source:
      'Dr. Chang\'s Doximity profile, https://www.doximity.com/pub/sheng-chang-md, cited by shengchangmd src/data/practice.ts (education: M.D., National Taiwan University College of Medicine, 1967). The National Taiwan University medical degree is also in the owner\'s written credentials list of 2026-08-06 (shengchangmd CLAUDE.md). Wording from shengchangmd src/pages/about.astro; the Chinese is shengchangmd src/pages/zh-hant/about.astro, with 國立臺灣大學醫學院, the institution\'s own name, from src/i18n/locales.ts.',
  },
  {
    id: 'alabama-residency',
    en: 'Residency in Anatomic and Clinical Pathology, University of Alabama Medical Center, 1970–1973.',
    zhHant:
      '1970 至 1973 年於 University of Alabama Medical Center 接受解剖病理學與臨床病理學住院醫師訓練。',
    status: 'confirmed',
    source:
      'Dr. Chang\'s Doximity profile, https://www.doximity.com/pub/sheng-chang-md, which puts his pathology residency at 1970–1973, as recorded in shengchangmd src/data/practice.ts (education.postgraduateTraining). The Alabama pathology residency is also in the owner\'s written credentials list of 2026-08-06 (shengchangmd CLAUDE.md).',
    note: 'The English is practice.ts\'s string verbatim. shengchangmd renders it in English on its Chinese pages, so the Chinese sentence frame here is new; 解剖病理學與臨床病理學 is the specialty rendering from shengchangmd locales.ts, and the institution stays in English because it has no supplied Chinese name. Flagged for Dr. Chang\'s read.',
  },
  {
    id: 'license-1979',
    en: 'Licensed to practice medicine in California in 1979, license A 33409.',
    zhHant: '1979 年取得加州醫師執照，執照號碼 A 33409。',
    status: 'confirmed',
    source:
      'Medical Board of California license A 33409, issued in 1979, as recorded in shengchangmd src/data/practice.ts (medicalLicenseNumber, and the issue date preserved in the comment block above the practice object). shengchangmd renders the number on its About page in both locales. Not re-checked against the Board\'s lookup in this session.',
    note: 'Year only, by controller ruling 2026-11-30: shengchangmd keeps the issue day unpublished on purpose (practice.ts, licenseIssuedDate), and publishes the number and the year. The 1979 date is why that site says 1979, not the 1997 in his own bio text. tests/data/wording.test.ts keeps the day out of every field. The heading 加州醫師執照 is shengchangmd\'s; 取得 and 執照號碼 are new and flagged for Dr. Chang\'s read.',
  },
  {
    id: 'family-physician',
    en: 'Practices family medicine in San Gabriel, California, and is board-certified by the American Board of Family Medicine.',
    zhHant: '於加州聖蓋博從事家庭醫學診療，並通過美國家庭醫學專科醫師認證。',
    status: 'confirmed',
    source:
      'shengchangmd src/data/practice.ts: boardCertifications[0].board "American Board of Family Medicine", practiceAreas.primary ["Family Medicine"], addressParts.locality "San Gabriel". The ABFM certification is also in the owner\'s written credentials list of 2026-08-06 (shengchangmd CLAUDE.md), and Dr. Chang supplied its most recent recertification year on 2026-11-12. English wording from shengchangmd src/pages/about.astro ("practiced as a family physician", "board-certified by the American Board of Family Medicine"); Chinese from shengchangmd src/pages/zh-hant/about.astro (「從事家庭醫學診療」「他通過美國家庭醫學專科醫師認證」) and locales.ts (tagline 「加州聖蓋博　家庭醫學專科醫師」).',
    note: 'No year on purpose. practice.ts gives firstCertified 1978 and currentStatus "Certified", but both date from shengchangmd\'s initial scaffold (441f55e) and no owner record re-supplies them; that scaffold also invented the 2026 recertification year (shengchangmd docs/solutions/logic-errors/invalid-schema-vocabulary-hid-invented-dates.md). The recertification year is not published here either. The Chinese sentence frame (於…，並…) is new; flagged for Dr. Chang\'s read.',
  },
  {
    id: 'aca-founded-1982',
    en: 'Co-founded the Arcadia Chinese Association with his wife, Min Mey Chang, in 1982.',
    zhHant: '1982 年與夫人張馬敏妹共同創辦 Arcadia Chinese Association。',
    status: 'confirmed',
    source:
      'The association\'s own 40th-anniversary yearbook (2022) gives 1982 ("回想四十年前是1982年") and names both founders: "由張勝雄醫師及夫人張馬敏妹女士在 Baldwin Stocker 小學，由放演一些……中國影片開始" — https://arcadiachineseassociation.org/wp-content/uploads/2022/10/ACA_2022_final_LR.pdf#page=28 | Also recorded on minmeychang.com (fact aca-founded), which keeps its own copy.',
    note: 'Yearbook quotations copied from minmeychang\'s facts.ts; the PDF was not re-read in this session. minmeychang notes a "38th Annual Gala" in Feb 2021 that would imply 1983, and goes with 1982; so does this site. Her Chinese name 張馬敏妹 is from minmeychang (family-confirmed) and the yearbook; 夫人 follows shengchangmd\'s zh-hant About page. The owner\'s bio also says he was founding president 1982–1990; that is not part of this fact.',
  },
  {
    id: 'aca-founding-president',
    en: "Served as the Arcadia Chinese Association's founding president from 1982 to 1990.",
    zhHant: '1982 年至 1990 年擔任 Arcadia Chinese Association 創會會長。',
    status: 'family',
    source:
      'Stated by the family: the biography text James Chang supplied to shengchangmd.com on 2026-08-06 (shengchangmd commit 0ceaf6b), live on its About page in all three locales from 2026-08-07 until 2026-11-30.',
    note: 'The founding presidency itself is now documented twice: the 1988 County of Los Angeles commendation in the archive (la-county-commendation-1988) and the association\'s own 2026 gala materials (aca-honored-2026: certificate and screen, "Founding President 1982"). The 1990 end year is still not, which is why this stays family-tier. aca-founded-1982 rests on the yearbook. Chinese copied from shengchangmd\'s zh-hant About page ("他自 1982 年至 1990 年擔任創會會長"). Moved here when that page was slimmed (shengchangmd PR #103).',
  },
  {
    id: 'library-renovation-role',
    en: 'During his years on the council, he was influential in the renovation of the Arcadia Public Library.',
    zhHant: '在市議會任職期間，他對 Arcadia 公共圖書館的整修扮演了重要角色。',
    status: 'family',
    source:
      'Stated by the family: the biography James Chang supplied to shengchangmd.com on 2026-08-05 (shengchangmd commit 4782cb5), live on its About page from then until 2026-11-30.',
    note: 'A characterization, not a record: the documented fact is library-groundbreaking-1995 (the sign lists him as a council member). Do not strengthen it (e.g. "led" or "secured funding"). Wording and Chinese copied from shengchangmd\'s About pages. Moved here in shengchangmd PR #103\'s follow-up.',
  },
  {
    id: 'police-hq-support',
    en: 'During his years on the council, he was a strong supporter of the new Arcadia police headquarters.',
    zhHant: '在市議會任職期間，他大力支持新建的 Arcadia 警察總部。',
    status: 'family',
    source:
      'Stated by the family: the biography James Chang supplied to shengchangmd.com on 2026-08-05 (shengchangmd commit 4782cb5), live on its About page from then until 2026-11-30.',
    note: 'A characterization, not a record. The police HQ groundbreaking photo is in the archive, but its caption is the only text and does not state his role. Wording and Chinese copied from shengchangmd\'s About pages.',
  },
  {
    id: 'council-terms',
    en: 'Served two terms on the Arcadia City Council, 1994–98 and 2000–04.',
    zhHant: '曾任兩屆 Arcadia 市議員（1994 至 1998 年、2000 至 2004 年）。',
    status: 'confirmed',
    source:
      'Two Arcadia Chamber of Commerce plaques, photographed: "Dr. Sheng Chang … In Appreciation For 4 Years of Outstanding and Dedicated Service To The Citizens of The City of Arcadia, 1994–1998", and "Dr. Sheng Chang, 2000–2004 … during your term as a Council Member" (shengchangmd public/images/recognition/chamber-commerce-council-1998.jpg and chamber-commerce-council-2004.jpg, read 2026-11-30). The terms also match the owner\'s bio as supplied (shengchangmd CLAUDE.md, "Two details normalised from the owner\'s bio text") | Also recorded on minmeychang.com (fact sheng-chang-mayor), which keeps its own copy.',
    note: 'English wording follows minmeychang\'s sheng-chang-mayor fact. The Chinese follows the same fact, with Arcadia kept in English as on shengchangmd.',
  },
  {
    id: 'first-chinese-american-council',
    en: 'In 1994, became the first Chinese-American to serve on the Arcadia City Council.',
    zhHant: '1994 年成為 Arcadia 市議會首位華裔議員。',
    status: 'confirmed',
    source:
      'https://arcadiahistory.andornot.net/en/permalink/newspaper31226 — Arcadia Weekly, as indexed by the Arcadia Public Library\'s Arcadia History Collection.',
    note: 'Link this permalink only, never the collection\'s search results (shengchangmd CLAUDE.md, "The Arcadia History Collection"). Re-read in a real browser on 2026-11-30 (the Task 4 controller; the site returns 403 to scripted fetches). It reads: "…In 1994, he was the first Chinese-American Arcadia City Council member." One of the two Arcadia Weekly records uses a broader ethnic term for the mayoralty, which is deliberately not used; shengchangmd\'s CLAUDE.md attributes it to newspaper31226 and its session memory to newspaper31744. Wording from shengchangmd\'s About page in both languages.',
  },
  {
    id: 'first-chinese-american-mayor',
    en: "In 2003, honored as Arcadia's first Chinese-American mayor.",
    zhHant: '2003 年經記載為 Arcadia 首位華裔市長。',
    status: 'confirmed',
    source:
      'https://arcadiahistory.andornot.net/en/permalink/newspaper31744 — Arcadia Weekly, as indexed by the Arcadia Public Library\'s Arcadia History Collection.',
    note: 'Permalink only, as for first-chinese-american-council. Re-read in a real browser on 2026-11-30 (the Task 4 controller). It reads: "…Dr. Sheng Chang was honored as Arcadia\'s first Chinese-American mayor.", and describes the centennial-year rotation plan. English follows shengchangmd\'s "was honored as the city\'s first Chinese-American mayor"; the Chinese follows its zh-hant "經記載為該市首位華裔市長". The two differ slightly (honored / recorded as) on shengchangmd too; flagged for Dr. Chang\'s read.',
  },
  {
    id: 'mayor-2003',
    en: "Served as rotating mayor from April to July 2003, Arcadia's centennial year.",
    zhHant: '2003 年 4 月至 7 月，於 Arcadia 建市百週年之際擔任輪值市長。',
    status: 'confirmed',
    source:
      'Gavel plaque, photographed: "Presented to Sheng Chang, M.D. / Centennial Year / April–July, 2003 / In recognition and appreciation of your dedicated service as mayor to the residents of Arcadia", listing the mayor pro tem, three council members and the city manager (shengchangmd public/images/recognition/mayor-gavel-plaque-2003.jpg, read 2026-11-30) | Arcadia Chamber of Commerce plaque: "Sheng Chang, Mayor … during the Centennial Year 2003" (chamber-commerce-mayor-2003.jpg) | Arcadia Weekly via the Arcadia History Collection — https://arcadiahistory.andornot.net/en/permalink/newspaper31744 | Also recorded on minmeychang.com (fact sheng-chang-mayor), which keeps its own copy.',
    note: 'Wording from shengchangmd\'s About page in both languages. A four-month rotating mayoralty is unusually short; the gavel plaque states it in writing.',
  },
  {
    id: 'library-groundbreaking-1995',
    en: 'The sign at the 1995 groundbreaking for the Arcadia Public Library renovation and addition lists Dr. Sheng Chang as a City Council member.',
    zhHant: '1995 年 Arcadia 公共圖書館整修擴建動土典禮的看板上，列出張醫師為市議員之一。',
    status: 'confirmed',
    source:
      'https://arcadiahistory.andornot.net/en/permalink/photographs1491 — Arcadia History Collection photograph of the groundbreaking, record date "June, 1995" (re-read 2026-11-30). The sign reads "City of Arcadia / Library Renovation & Addition … Dr. Sheng Chang, Council Member" (read from the image, shengchangmd public/images/recognition/library-groundbreaking.jpg, 2026-11-30).',
    note: 'The year 1995 is not on the sign; it comes from the collection\'s record, re-read in a real browser on 2026-11-30 (the Task 4 controller), which gives "Date: June, 1995" and the title "Groundbreaking ceremonies for the remodel/expansion project at Arcadia Public Library … L-R: Sheng Chang, Mary Young, Dennis Lojeski, Barbara Kuhn." Wording follows the photo caption communityPhotos.photo10 in shengchangmd locales.ts. The caption\'s zh-hant says 擴建 only; 整修 is added from shengchangmd\'s zh-hant About page so the Chinese matches "renovation and addition". Flagged for Dr. Chang\'s read. The photo may be used only with the credit in the global constraints.',
  },
  {
    id: 'aca-honored-2026',
    en: 'On December 6, 2026, the Arcadia Chinese Association honored him as its founding president at its 44th annual gala, held at Le Méridien Pasadena Arcadia, presenting him with a Legacy of Leadership certificate.',
    zhHant:
      '2026 年 12 月 6 日，Arcadia Chinese Association 於 Le Méridien Pasadena Arcadia 舉行第 44 屆年度晚會，表彰他為創會會長，並頒贈「Legacy of Leadership」證書。',
    status: 'confirmed',
    source:
      'Photograph of the presentation, supplied by James Chang on 2026-12-07 (archive item aca-44th-banquet-2026): the certificate reads "Legacy of Leadership / Presented to Founding President / Dr. Sheng Chang 張勝雄博士", and the screen behind the stage reads "Dr. Sheng Chang • 張勝雄 / Founding President 1982". | The event, date and venue from the association\'s own flyer, read 2026-12-07: "44th Annual Gala", "Sunday, December 6, 2026", "Le Méridien Arcadia, 130 W Huntington Dr, Arcadia, CA 91007" — https://arcadiacachamber.org/wp-content/uploads/2026/11/ACA-Gala-2026-Flyer.pdf , linked from the Arcadia Chamber of Commerce post "Arcadia Chinese Association 44th Annual Gala is December 6" (2026-11-11) — https://arcadiacachamber.org/arcadia-chinese-association-44th-annual-gala-is-december-6/ | The hotel\'s official name, Le Méridien Pasadena Arcadia, is Marriott\'s: https://www.marriott.com/en-us/hotels/laxme-le-meridien-pasadena-arcadia/overview/',
    note: '44th in 2026 is consistent with the 1982 founding in aca-founded-1982. The certificate\'s 博士 is the community\'s honorific for a physician and is not evidence of a doctorate; do not cite it for the Ph.D. The flyer prints the association\'s Chinese name as 亞凱迪亞華人協會; this site keeps the English name inside Chinese sentences, as everywhere else. The certificate\'s smaller Chinese text is not legible in the photograph, so the award name stays in English here rather than inventing a Chinese title.',
  },
  {
    id: 'historymakers-2026',
    en: 'With his wife, Min Mey Chang, received the Dr. Dan S. Louie Jr. Lifetime Achievement Award from the Chinese American Museum in Los Angeles, at its 30th Annual Historymakers Awards Gala in 2026.',
    zhHant:
      '2026 年與夫人張馬敏妹共同獲頒洛杉磯華美博物館「呂國芳博士終身成就獎」，於該館第 30 屆歷史締造者頒獎典禮受獎。',
    status: 'confirmed',
    source:
      'Sing Tao Daily 星島日報, 2026-09-12: "張勝雄醫生與夫人張馬敏妹獲頒「呂國芳博士終身成就獎」" — https://www.singtaousa.com/2026/09/12/news/usa/chinese-american-museum-honors/ | World Journal 世界日報, 2026-09-16: "本屆「呂國芳博士終身成就獎」由醫師張勝雄與妻子張馬敏妹獲得" — https://www.worldjournal.com/wj/story/121359/9757656 | Date, venue and theme from the museum\'s own event page: Saturday, September 26, 2026, The Westin Bonaventure Hotel and Suites — https://camla.org/30th-annual-historymakers-awards-gala/ | Also recorded on minmeychang.com (fact historymakers-lifetime-achievement), which keeps its own copy.',
    note: 'Wording adapted from minmeychang\'s fact (夫婿張勝雄醫師 becomes 夫人張馬敏妹). Sources copied from that fact, not re-fetched here.',
  },
]

// Loaded via import.meta.glob rather than a static import: the file is
// gitignored and legitimately absent in a fresh clone, and a static import
// would fail the build. glob returns {} when nothing matches.
const pendingModules = import.meta.glob<{ pendingFacts?: Fact[] }>(
  './facts.pending.ts',
  { eager: true }
)

const loadedPending: Fact[] = Object.values(pendingModules).flatMap(
  (m) => m.pendingFacts ?? []
)

/** Drafted but unchecked. Never rendered. Empty unless facts.pending.ts exists locally. */
export const pendingFacts: Fact[] = loadedPending

/** The only facts any page may render.
 *
 * Derived from ALL facts, not just `confirmedFacts`. Filtering `confirmedFacts`
 * alone would make the guard vacuous — that array contains no unverified facts
 * by construction, so the filter could never remove anything and the test
 * asserting "nothing unverified renders" could never fail. Deriving from the
 * union means the status field is what actually decides, which is the point.
 * A fact mislabeled 'confirmed' in either file is then caught by
 * `every renderable fact cites a source`.
 */
export const renderableFacts: Fact[] = [...confirmedFacts, ...pendingFacts].filter(
  (f) => f.status !== 'unverified'
)

export const hasPendingFacts = pendingFacts.length > 0
