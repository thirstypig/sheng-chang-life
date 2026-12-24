# STATUS — sheng-chang-life
Last updated: 2026-12-23
TL;DR: Phase A is live at life.shengchangmd.com (PR #1, merged 2026-11-30): six pages per locale (Home, Story, Timeline, Recognition, Videos, and a gated Family page), his seal and favicon, sixteen facts (thirteen documented, three from the family's biography), and a practice link with phone on every page. Search indexing stays off. The Chinese copy has not had a fluent read, so zh-hant is marked unreviewed.

## What it is
A static bilingual (English / Traditional Chinese) personal site for Sheng Chang (張勝雄), published by his family at life.shengchangmd.com. It is a sibling of the practice site shengchangmd.com and of minmeychang.com, built on the same engine.
- Six routes per locale: home, story, timeline, recognition, videos, family.
- Home shows three headline figures (1982, 1994, 2003) labeled with their facts' own text. Story is short per-locale Markdown built only from the facts. Timeline lists eleven entries that point at fact ids and render the fact's own text.
- Recognition shows 23 photographs in a lightbox. The three Arcadia History Collection photographs carry the library's credit. Videos shows the two 2026 gala videos as thumbnail links, and a third-party Arcadia documentary (from 26:07) as a plain card without its thumbnail.
- Family holds 83 numbered, uncaptioned photos, gated by `FAMILY_PUBLIC = false` in `src/data/flags.ts`: noindex, not in the nav, not in the sitemap, no `/photo/<id>/` share pages.
- `src/data/facts.ts` holds thirteen confirmed facts and three family-tier ones (ACA founding president 1982–1990, influential in the library renovation, strong supporter of the new police headquarters). The confirmed ones: name, education, residency, license, family physician and board certification, the Arcadia Chinese Association, council terms, the two "first Chinese-American" records, the 2003 mayoralty, the 1995 library groundbreaking, the 2026 Historymakers award, and the association's 2026 founding-president honor.
- Every page's footer links to the practice site and shows the practice phone as a `tel:` link. The Story links to minmeychang.com.

## Stack & hosting
- Astro 7 + Tailwind v4, `@astrojs/sitemap`, TypeScript, Vitest, Playwright (Chromium and WebKit).
- Postbuild guards: `verify-css.mjs` and `verify-no-notes.mjs`. Tests that read the built HTML run again after the build with `REQUIRE_DIST=1`.
- Photo ingest strips metadata and refuses the practice site's BLOCKED files. The local archive editor (`npm run admin`) has CSRF/DNS-rebinding guards and validates input before writing.
- GitHub Pages via `deploy.yml` on push to `main`. Both `deploy.yml` and `ci.yml` (on pull requests) run typecheck, tests, build, build-output tests and Playwright; a red test stops the deploy.
- Search indexing OFF: `ALLOW_INDEXING: 'false'` in both workflows, and robots.txt says `Disallow: /`.

## URLs
- Live: https://life.shengchangmd.com (noindex until Task 11)
- Repo: https://github.com/thirstypig/sheng-chang-life

## Shipped recently
- 2026-12-08: Chinese pages name the association 亞凱迪亞華人協會 (the form on its own 2026 gala flyer) instead of the English "Arcadia Chinese Association": Story, Links, timeline, two recognition captions.
- 2026-12-08: the Story's Links section lists one link per line (each a 44px target; the association's four links had shared one wrapped row), and the timeline's 2026 gala entry links the Chamber's post on the words "44th annual gala" / 「第 44 屆年度晚會」, as the Story does.
- 2026-12-08: every top-bar button is at least 44x44 (phone page buttons were 40px tall, the A−/A+/theme/language controls 40px wide), at every width and text size; the phone menu still shows every page on the first screen.
- 2026-12-07: The Story links the Arcadia Chinese Association's site and the Chamber's post for its 44th gala, and ends with a Links section: Dr. Chang's Facebook and the association's website, Instagram, Facebook and YouTube (all owner-supplied, in `src/data/links.ts`). His Facebook is the Person's `sameAs` in structured data. The ACA honor now reads "gala" (the event's own name) and its date, "44th" and venue are documented by the association's flyer, no longer only the family's account.
- 2026-12-07: The Arcadia Chinese Association honored Dr. Chang as its founding president at its 44th annual banquet, December 6, 2026, at Le Méridien Pasadena Arcadia (Legacy of Leadership certificate). New confirmed fact `aca-honored-2026`, a timeline entry, a Story sentence in both languages, and the presentation photo on Recognition (metadata stripped on ingest). The photo shows the certificate and a screen reading "Founding President 1982"; the date, "44th" and venue are James Chang's account. `aca-founding-president` stays family-tier because its 1990 end year is still undocumented.
- 2026-12-07: The top bar is one row on desktop (from 1024px): page buttons left; Share, A−/A+, theme and language right. Phones keep the two-row layout so every page shows without a swipe; enlarged text wraps instead of overflowing. A new browser test fails if the desktop bar splits into two rows.
- 2026-12-04: Videos page polish, from a design review: a one-line note that videos open on YouTube; the channel credit reads "on X's YouTube channel" / 「X 的 YouTube 頻道」 (was 「影片發布於 X」, which read as a place); the view count moved from a red badge on the thumbnail into the gray credit line; and the footer no longer runs "Phone(626)…" together, guarded by a built-output test.
- 2026-12-04: Videos gained a third entry, Noah Ellison's Arcadia documentary, linked at 26:07 where Dr. Chang appears (PR #6). It has a neutral caption instead of the video's own title, and a plain "Watch from 26:07" card instead of YouTube's thumbnail, which prints "CHINESE MILLIONAIRES TOOK OVER THIS TOWN". What he says at 26:07, and the rest of the 41 minutes, has not been reviewed; the owner added it knowing that.
- 2026-12-01: `main` is protected by a GitHub ruleset: a pull request with a green `check` is required, force-pushes and deletion are blocked, and no one can bypass it, admins included.
- 2026-12-01: The browser tests now gate every deploy, not only pull requests: `deploy.yml` runs them after the build and before the site is uploaded, as the practice site's has since its PR #104.
- 2026-11-30: Rendered-contrast browser tests: every route, both languages, both themes, at rest and on hover (48 tests, each in Chromium and WebKit). All pass on the current site. They were proven to fail by dimming a dark-mode token, by a hover-only rule, and by putting the wrong token on the theme toggle's fill. Ported from the shengchangmd testing pilot (PR #104), whose version of this check found a real dark-mode contrast bug.
- 2026-11-30: Phase A merged (PR #1) and deployed. minmeychang.com's Story now links here (minmeychang PR #83); the practice site's About page links here and its civic history, photos and videos moved here (shengchangmd PR #103).
- 2026-11-30: Three claims from the family's biography moved here from the practice site's About page (slimmed in shengchangmd PR #103): ACA founding president 1982–1990, influential in the library renovation, strong supporter of the new police headquarters. They are 'family' tier, not 'confirmed', because no document corroborates them. Chinese copied verbatim from the practice site; font subset rebuilt for the new characters.
- 2026-11-30: The practice site now carries the same Arcadia library credit (shengchangmd PR #102, merged).
- 2026-11-30: Final review fixes on PR #1. Added a test that fails on any lat/lon pair in a tracked text file. Added the family-physician fact to the Story. Marked zh-hant unreviewed and kept unreviewed pages out of the sitemap. Widened the wording guards to every rendered string. Removed dead code carried from minmeychang. The admin editor now answers a malformed save with 400.
- 2026-11-30: Task 8, site-wide guards. Every page links to shengchangmd.com and shows the practice phone. Built-output tests cover the practice link, Arcadia search links, the family gate and the seal label. Playwright covers the language round trip, theme, lightbox, share URL, and overflow at 320/390px at 1.6x.
- 2026-11-30: Task 7, the family gallery: 83 photos behind `FAMILY_PUBLIC`.
- 2026-11-30: Task 6, Recognition and Videos. 22 photographs re-run through `npm run photos`, captions copied from shengchangmd.com, the Arcadia credit on exactly three, two gala videos as links. The archive editor was hardened.
- 2026-11-30: Task 5, photo ingest refuses BLOCKED files and strips metadata.
- 2026-11-30: Task 4, Home, Story and Timeline built from facts.
- 2026-11-30: Task 3, the facts, with document-first sources and pinned wordings.
- 2026-11-30: Task 2, his seal (alpha mask painted with `--seal`) and the favicon.
- 2026-11-30: Repo created as a stripped copy of minmeychang (source commit cce254f).

## In progress
- Google Analytics 4 (branch `feat/ga4-tag`, PR open): tag and a bilingual footer notice, built and tested, off until the property's Measurement ID replaces the placeholder in `src/data/analytics.ts`. Loads only on life.shengchangmd.com, never in previews or CI.
- Nothing in flight. The next step is Task 11 (family photo privacy review), which needs Jimmy.

## Open issues / blockers
- The zh-hant copy has not had a fluent read. Several Chinese sentence frames were written new.
- No touch icons, web manifest or share image yet (no source artwork).
- The practice phone here is a second copy. If it changes, update both repos.
- The family photos are plain files under `public/archive/`. The gate hides the page, not the files.

## Next up
1. Task 11: privacy review of the family gallery, then flip `FAMILY_PUBLIC`, decide `reviewed['zh-hant']`, and turn indexing on.
2. Dr. Chang's read of the Chinese, then decide `reviewed['zh-hant']`.

## Recent decisions
- 2026-12-23: The site will count visits with Google Analytics 4, Google signals on, with a footer notice saying so. Why: Jimmy wants analytics across all the family sites.
- 2026-12-01: Branch protection on `main` has no bypass, not even for admins. Why: agents act through the owner's GitHub account, so an admin bypass would let them push to `main` too. Emergency path: switch the ruleset off in Settings → Rules.
- 2026-11-30: zh-hant is marked unreviewed. Why: the Chinese has not had a fluent read, and indexing it first would make corrections slow to reach Google.
- 2026-11-30: The family-physician fact carries no year. Why: the practice site's 1978 certification year came from its first scaffold and was never re-supplied.
- 2026-11-30: The family gallery is gated by one flag. Why: one constant drives every exclusion, so none can be forgotten when it flips.
- 2026-11-30: The practice phone is copied once into this repo. Why: a patient who lands here must reach the practice in one click.
- 2026-11-30: Start from minmeychang's engine and strip her content. Why: its guards took weeks to get right.
- 2026-11-30: The Ph.D. is omitted from this site. Why: nothing corroborates it.

## Needs Jimmy
- Create the GA4 property and web stream for life.shengchangmd.com and send its Measurement ID (G-…).
- Arrange Dr. Chang's read of the Chinese written for this site:
  - the `zhHant` fields in `src/data/facts.ts` (the new frames are noted in `alabama-residency`, `license-1979`, `first-chinese-american-mayor`, `library-groundbreaking-1995` and `family-physician`)
  - `src/content/story/zh-hant.md`
  - the zh-hant block of `src/i18n/ui.ts`
  - the zh-hant photo captions in `src/data/archive.ts` (copied from the practice site, which he has not read either)
- Do the privacy review of the family photos (Task 11).
