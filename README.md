# sheng-chang-life

A personal, bilingual (English and Traditional Chinese) site for Sheng Chang (張勝雄), published by his family at https://life.shengchangmd.com. It is a sibling of the practice site, shengchangmd.com.

It started as a stripped copy of the minmeychang.com engine (source commit `cce254f`): same Astro 7, Tailwind v4, Vitest and Playwright setup, none of her content. See `STATUS.md` for where it stands and `docs/plans/2026-11-30-life-site.md` for the build plan.

## Status

Phase A is built and in review (PR #1). Merging it deploys:

- **Six routes per locale** (English and `/zh-hant/`): Home, Story, Timeline, Recognition, Videos and Family.
- **Family is gated** by `FAMILY_PUBLIC = false` in `src/data/flags.ts`. Until that flips, the page is noindex, missing from the nav and the sitemap, and its photos get no `/photo/<id>/` share pages.
- **His seal** (`NameSeal.astro`, an alpha mask painted with `--seal`) and the favicon pair.
- **Twelve confirmed facts** in `src/data/facts.ts`, each with a document-first source. Home, Story and Timeline render only from them.
- **Recognition:** 22 photographs in a lightbox. The three Arcadia History Collection photos carry the library's credit.
- **Videos:** the two 2026 gala videos, as thumbnail links (no embeds).
- **A practice link and phone on every page**, plus a link to minmeychang.com from the Story.
- **Search indexing off:** `ALLOW_INDEXING: 'false'` in both workflows, and robots.txt is `Disallow: /`. Even with indexing on, zh-hant stays noindex until `reviewed['zh-hant']` in `src/i18n/ui.ts` is set, because the Chinese has not had a fluent read.

`STATUS.md` has what comes next (Tasks 11 to 13).

## Setup

```bash
npm install
npm run dev        # http://localhost:3180
npm run build      # postbuild runs scripts/verify-css.mjs and verify-no-notes.mjs
npm test           # Vitest
npm run typecheck  # astro check
npm run test:e2e   # Playwright; build first
```

## Rules that matter

- **Facts come from source, never memory.** Every rendered fact lives in `src/data/facts.ts` with a `confirmed` (document-first source) or `family` (dated) status. Unverified claims live in the gitignored `src/data/facts.pending.ts`.
- **Both locales, always.** English and Traditional Chinese (Taiwan usage) at full parity; tests fail a missing or untranslated string. English is American English.
- **The repo is public.** Photo originals (`src-photos/`, `src-documents/`) and the source font (`src-fonts/`) are gitignored; published images carry no metadata.
- **Branch, then pull request.** Never push to `main`: a push to `main` deploys.

## Asset scripts

None of these run automatically; each one exists because its output is committed and can drift from its source.

| Command | What it does | Run it when |
|---|---|---|
| `npm run fonts` | Subsets Noto Serif TC to the glyphs actually used (needs `src-fonts/NotoSerifTC-Regular.otf`) | Any time Chinese copy changes; `tests/fonts/coverage.test.ts` fails until you do |
| `npm run photos` | Ingests `src-photos/incoming/` into `public/archive/`, strips metadata, refuses the practice site's BLOCKED files (`scripts/blocked-photos.mjs`), builds thumbnails. It cannot see an address or face in a picture: redact the original by hand first, and look at every output | New photographs arrive |
| `npm run admin` | Local archive editor at 127.0.0.1:4170. It writes `src/data/archive.ts`, requires a per-run token, checks Host and Origin, and validates every field before writing | Recaptioning or reordering photos |
| `npm run thumbs` | Builds grid thumbnails | A photo is replaced by hand |

## Build guards

`scripts/verify-css.mjs` fails the build if Tailwind produced no real output. `scripts/verify-no-notes.mjs` fails the build if a `note` or non-URL `source` from the data files reaches `dist/`. A positive control (`CONTROL_FACT_ID`, the `council-terms` fact, rendered on the timeline) must be found in `dist/` first, so the check cannot pass with a broken reader.

After the build, CI reruns the tests that read `dist/` with `REQUIRE_DIST=1` (the list is in `ci.yml`): the practice link on every page, no Arcadia search-results link, the family gate in the built output, and the seal announced once. Playwright (`tests/e2e/`) covers navigation, the language round trip, theme, the lightbox, share URLs and large text at 320px.

## Deployment

GitHub Pages through `.github/workflows/deploy.yml` (GitHub Actions: `upload-pages-artifact` and `deploy-pages`), on push to `main` only. `ci.yml` runs typecheck, tests, build and Playwright on every pull request.
