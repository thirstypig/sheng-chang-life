# STATUS — sheng-chang-life
Last updated: 2026-11-30
TL;DR: The repo for Sheng Chang's personal site now exists as a stripped copy of the minmeychang engine: six bilingual placeholder pages, empty data modules and green checks, with no indexing and nothing about Dr. Chang published yet. Next is his seal and the confirmed facts.

## What it is
A static bilingual (English / Traditional Chinese) personal site for Sheng Chang (張勝雄), published by his family at life.shengchangmd.com. It is a sibling of the practice site shengchangmd.com and of minmeychang.com, built on the same engine.
- Six pages per locale: home, story, timeline, recognition, videos, family. Every page except home shows its heading and the line "This page is being prepared." and states no fact.
- Content data modules (`facts`, `archive`, `timeline`, `videos`, `media`) are present and empty. Nothing is published about Dr. Chang beyond his name.
- Every fact must come from a document or a dated family statement, never from memory; unconfirmed facts stay in a gitignored pending file.

## Stack & hosting
- Astro 7 + Tailwind v4, `@astrojs/sitemap` (en / zh-hant i18n), TypeScript, Vitest, Playwright (Chromium and WebKit).
- Postbuild guards: `verify-css.mjs`, `verify-no-notes.mjs` (vacuous until facts exist). Asset scripts for fonts, thumbnails and photo ingest. Local archive editor (`npm run admin`); dev port 3180.
- GitHub Pages via `deploy.yml` (typecheck, test, build, deploy on push to `main`); `ci.yml` runs the same checks on pull requests, plus Playwright end-to-end tests.
- Search indexing OFF (`ALLOW_INDEXING: 'false'`) until a later phase.

## URLs
- Live: https://life.shengchangmd.com (placeholder page until the first deploy of this build)
- Repo: https://github.com/thirstypig/sheng-chang-life

## Shipped recently
- 2026-11-30: Repo created as a stripped copy of minmeychang (source commit cce254f). Her pages, data, seal, logos, share image and tests were removed; the six routes were created in both locales; the carried locale, route, font and doc-link tests pass.

## In progress
- Phase A of the build plan (`docs/plans/2026-11-30-life-site.md`): Task 1 (this copy) is done on branch `feat/build-site`; Tasks 2 to 9 follow.

## Open issues / blockers
- No favicon, touch icons, manifest or share image yet; they return with Dr. Chang's seal (Task 2).
- The footer link to the practice site and the family links are not built yet.
- The Chinese copy has not been read by a native speaker.

## Next up
1. Task 2: Dr. Chang's seal, favicon, icons and share image.
2. Task 3: the confirmed facts and the first real content.
3. Tasks 4 to 9: pages, photos, the family-gallery gate and browser checks.

## Recent decisions
- 2026-11-30: Start from a copy of minmeychang's engine rather than from scratch, and strip her content. Why: the engine's guards (locale parity, fonts, large text, metadata) took weeks to get right.
- 2026-11-30: The Ph.D. is omitted from this site. Why: it rests on one relayed statement and nothing corroborates it.

## Needs Jimmy
- Nothing yet.
