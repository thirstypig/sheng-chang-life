# STATUS — sheng-chang-life
Last updated: 2026-11-30
TL;DR: The repo for Sheng Chang's personal site is a stripped copy of the minmeychang engine with his seal, eleven sourced facts in `src/data/facts.ts`, and real Home, Story and Timeline pages and (Task 6) Recognition and Videos pages in both locales. Task 7: the 83-photo family gallery is built but gated behind `FAMILY_PUBLIC = false` (noindex, not in nav or sitemap, no share pages). No indexing.

## What it is
A static bilingual (English / Traditional Chinese) personal site for Sheng Chang (張勝雄), published by his family at life.shengchangmd.com. It is a sibling of the practice site shengchangmd.com and of minmeychang.com, built on the same engine.
- Six pages per locale: home, story, timeline, recognition, videos, family. Home shows three headline figures (1982, 1994, 2003) labeled with their facts' own text; Story is short per-locale Markdown (`src/content/story/`) built only from the facts; Timeline lists ten entries that point at fact ids and render the fact's text. Recognition shows 22 photographs in a lightbox (three Arcadia History Collection photos carry the library's credit); Videos shows the two 2026 gala videos as thumbnail links. Family shows 83 numbered, uncaptioned photos but is hidden (unlinked, noindex, out of the sitemap, no share pages) until `FAMILY_PUBLIC` in `src/data/flags.ts` is set (Task 11, after the privacy review).
- `facts.ts` holds eleven confirmed facts (name, education, residency, license, the Arcadia Chinese Association, council terms, the two "first Chinese-American" records, the 2003 mayoralty, the 1995 library groundbreaking, the 2026 Historymakers award). All eleven now render. `timeline` and `figures` reference facts by id; `media` is still empty; `archive` holds the 22 recognition photographs and `videos` the two gala videos.
- Every fact must come from a document or a dated family statement, never from memory; unconfirmed facts stay in a gitignored pending file.

## Stack & hosting
- Astro 7 + Tailwind v4, `@astrojs/sitemap` (en / zh-hant i18n), TypeScript, Vitest, Playwright (Chromium and WebKit).
- Postbuild guards: `verify-css.mjs`, `verify-no-notes.mjs` (armed since Task 3; its positive control is the `council-terms` fact since Task 4). Asset scripts for fonts, thumbnails and photo ingest. Local archive editor (`npm run admin`); dev port 3180.
- GitHub Pages via `deploy.yml` (typecheck, test, build, deploy on push to `main`); `ci.yml` runs the same checks on pull requests, plus Playwright end-to-end tests.
- Search indexing OFF (`ALLOW_INDEXING: 'false'`) until a later phase.

## URLs
- Live: https://life.shengchangmd.com (placeholder page until the first deploy of this build)
- Repo: https://github.com/thirstypig/sheng-chang-life

## Shipped recently
- 2026-11-30: Task 8, site-wide guards. Every page (and each share page) carries a footer link to shengchangmd.com and the practice phone as a `tel:` link; the number is a second copy of the practice's (see `docs/decisions.md`). New tests read the built HTML after the build (`REQUIRE_DIST=1`, own CI step): practice link on every page, no Arcadia search link, family gate in the built output, seal announced once. New Playwright specs: language round trip, theme persistence, lightbox, share URL, overflow at 320/390px at 1.6x via the A+ button. Contrast and mainland-wording (醫生/聯繫/信息) guards added. The footer seal is now decorative.
- 2026-11-30: Task 6, Recognition and Videos. 22 photographs re-run through `npm run photos` (metadata stripped), captions copied from shengchangmd.com in both locales; the Arcadia credit on exactly three; two gala videos as thumbnail links. The local archive editor now refuses cross-site and rebound-host saves (per-run token) and validates every field before writing. The zh-hant photo captions are copied from the practice site and are not yet read by Dr. Chang.
- 2026-11-30: Task 4, Home, Story and Timeline pages. Timeline entries and home figures reference fact ids and never restate fact text (tests: `timeline`, `figures`); the Story Markdown is checked for numbers no fact prints, cross-locale year parity and unsourced praise (`story`). The copy tests now read the Story. Chinese sentence frames written new in this task are listed for Dr. Chang's read in the PR.
- 2026-11-30: Task 3, the facts. Eleven confirmed facts with document-first sources; the four shared with minmeychang.com name it as the other copy. `tests/data/wording.test.ts` pins the ids and the fixed wordings. The unsourced `knowsLanguage` claim was removed from the structured data. Chinese sentence frames written new in this task are listed for Dr. Chang's read in the PR.
- 2026-11-30: Repo created as a stripped copy of minmeychang (source commit cce254f). Her pages, data, seal, logos, share image and tests were removed; the six routes were created in both locales; the carried locale, route, font and doc-link tests pass.

## In progress
- Phase A of the build plan (`docs/plans/2026-11-30-life-site.md`): Task 1 (this copy) is done on branch `feat/build-site`; Tasks 2 to 9 follow.

## Open issues / blockers
- No favicon, touch icons, manifest or share image yet; they return with Dr. Chang's seal (Task 2).
- The family links are not built yet (gated behind `FAMILY_PUBLIC`).
- The practice phone here is a second copy; update both repos if it changes.
- The Chinese copy has not been read by a native speaker.

## Next up
1. Tasks 4 to 9: pages, photos, the family-gallery gate and browser checks.

## Recent decisions
- 2026-11-30: Start from a copy of minmeychang's engine rather than from scratch, and strip her content. Why: the engine's guards (locale parity, fonts, large text, metadata) took weeks to get right.
- 2026-11-30: The Ph.D. is omitted from this site. Why: it rests on one relayed statement and nothing corroborates it.

## Needs Jimmy
- Nothing yet.
