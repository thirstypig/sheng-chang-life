# Architecture decisions

One line per decision: date, the decision, and why. Read this before changing the architecture, and add a line for each new decision (see CLAUDE.md, "Workflow rules"). Entries marked *inherited* were made on minmeychang and still apply here; the dates are hers.

- **2026-11-30 — life.shengchangmd.com starts as a copy of minmeychang's engine, with her content stripped.** The engine's guards (locale parity, font coverage, large-text e2e, metadata strip) took weeks to get right. Copied with `git archive` from `origin/main` at cce254f so the other checkout was never touched.
- **2026-11-30 — Content data modules start empty and the six routes show a neutral placeholder.** Nothing about Dr. Chang is published until a fact is confirmed in `facts.ts`. `verify-no-notes.mjs` is vacuous in that state and refuses to pass once facts exist until `CONTROL_FACT_ID` is set.
- **2026-11-30 — Indexing is off (`ALLOW_INDEXING: 'false'`).** The site opens to search engines only in a later phase.
- **2026-11-30 — The seal is an alpha mask painted with `--seal`, one file for both themes.** `public/images/chop-mask.png` copied byte-for-byte from the practice site, `--seal` `#c1392b` light / `#e0685a` dark. A per-theme PNG pair would bake one theme's ink into the artwork. `tests/assets/css-referenced-assets.test.ts` guards the mask.
- **2026-11-30 — The favicon is two PNGs (light default, dark by media query).** Copied byte-for-byte from the practice site; a favicon cannot take a CSS variable. Touch icons, web manifest and og:image are left out until there is source artwork.
- **2026-11-30 — Removed `npm run seal`, `favicon`, `touch-icons` and their three scripts.** They pointed at minmeychang's gitignored `src-logos/` sources and nothing imported them.
- **2026-11-30 — The bilingual site name is derived from the `siteName` ui keys (`bilingualSiteName()`).** og:site_name and structured data no longer hardcode "Sheng Chang 張勝雄".
- **2026-08-05 — Static Astro site on GitHub Pages, no server (inherited).** No logins or user data, so static pages are cheap, fast and have almost nothing to attack.
- **2026-08-05 — Two full locales, English and Traditional Chinese (Taiwan usage), at parity (inherited).** Tests fail a missing or untranslated string.
- **2026-08-05 — Several short, flat pages instead of one long scroll (inherited).** `src/i18n/routes.ts` is the single page list and drives the menu, previous/next links and the route test.
- **2026-08-05 — Content lives in typed data modules (`src/data/*.ts`), not in page markup (inherited).** Facts carry a source and a tier. Notes never reach the page (`verify-no-notes.mjs`).
- **2026-08-05 — The repo is public, so originals and unreviewed claims stay out of git (inherited).** `src-photos/`, `src-documents/`, `facts.pending.ts` and `docs/interview/` are gitignored.
- **2026-08 — A subset of Noto Serif TC is generated and committed (`npm run fonts`) (inherited).** The coverage test fails if a new character is missing.
- **2026-09 — The archive editor is local only (`npm run admin`) (inherited).** Hosting it would need a GitHub token on a server. It writes `src/data/archive.ts` and keeps only `EDITABLE_KEYS`.
- **2026-11-23 — `src/styles/global.css` stays unlayered (inherited).** It overrides Tailwind v4 utilities whatever their specificity.
- **2026-11-23 — Photo share links go to `/photo/<id>/` pages (inherited).** Messaging apps drop `#…`. Here they are gated behind `FAMILY_PUBLIC` for family photos (Task 7).
- **2026-11-30 — Browser behavior is tested with Playwright in CI, in Chromium and WebKit (inherited).** Specs run against the built site (`astro preview`).
- **2026-11-30 — "Arcadia" and "Arcadia Chinese Association" stay in English inside Chinese facts.** shengchangmd's zh-hant copy does this; minmeychang writes 亞凱迪亞華人協會 while the association's own site prints 阿卡迪亚華人协会, so there is no settled Chinese name to copy.
- **2026-11-30 — No `knowsLanguage` in the structured data.** It was unsourced, and 'zh-Hant' names a script, not a language. Re-add only from a fact.
