# sheng-chang-life

A personal, bilingual (English and Traditional Chinese) site for Sheng Chang (張勝雄), published by his family at https://life.shengchangmd.com. It is a sibling of the practice site, shengchangmd.com.

It started as a stripped copy of the minmeychang.com engine (source commit `cce254f`): same Astro 7, Tailwind v4, Vitest and Playwright setup, none of her content. See `STATUS.md` for where it stands and `docs/plans/2026-11-30-life-site.md` for the build plan.

## Status

Pre-launch. Six placeholder pages per locale (home, story, timeline, recognition, videos, family), empty data modules, and search indexing off. Nothing about Dr. Chang is published beyond his name.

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
| `npm run photos` | Ingests `src-photos/incoming/` into `public/archive/`, strips metadata, builds thumbnails | New photographs arrive (reworked in Task 5) |
| `npm run thumbs` | Builds grid thumbnails | A photo is replaced by hand |

`npm run seal`, `npm run favicon` and `npm run touch-icons` are leftovers from minmeychang's seal and are rewritten in Task 2.

## Build guards

`scripts/verify-css.mjs` fails the build if Tailwind produced no real output. `scripts/verify-no-notes.mjs` fails the build if a `note` or non-URL `source` from the data files reaches `dist/`; with no facts yet it reports itself as vacuous.

## Deployment

GitHub Pages through `.github/workflows/deploy.yml` (GitHub Actions: `upload-pages-artifact` and `deploy-pages`), on push to `main` only. `ci.yml` runs typecheck, tests, build and Playwright on every pull request.
