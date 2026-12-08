# CLAUDE.md

## Status file

STATUS.md is read by Jimmy's claude.ai assistant as the source of truth. Whenever a change affects scope, stack, hosting, URLs, shipped features, open bugs, or next phases, update STATUS.md and its Last updated date in the SAME commit.

## Status handoff

At the end of every session where anything changed (code, decisions, or plans), update STATUS.md: bump Last updated, rewrite the TL;DR, move finished items to Shipped recently, and refresh In progress / Next up / Needs Jimmy. Commit it with the session's other changes, on the session's branch, and ship it through the normal pull request (see "Merging" below). Never push to `main` directly: a push to `main` deploys. Never put secrets, API keys, env values, passwords, or client/patient personal details in STATUS.md. Assume this file is public.

## Life-site constraints (binding)

This is the personal site for Sheng Chang (張勝雄), published by his family. It began as a stripped copy of the minmeychang site (source commit cce254f) and keeps that site's engine; none of her content came along. The repo is **public**.

- **Domain:** https://life.shengchangmd.com. `ALLOW_INDEXING` stays `'false'` in the workflows until Task 11. Separately, `reviewed['zh-hant']` in `src/i18n/ui.ts` is `false` (no fluent read of the Chinese yet), which keeps zh-hant pages noindex and out of the sitemap even once indexing is on. Task 11 decides both.
- **Locales:** `en` and `zh-hant` only, at full parity. Taiwan usage in Chinese: 醫師, not 醫生; 聯絡, not 聯繫; 資訊, not 信息. Full-width punctuation. American English.
- **Never invent** a date, title, award, name or Chinese rendering. Every rendered fact lives in `src/data/facts.ts` with status `confirmed` (the `source` leads with a document) or `family` (dated). `unverified` facts never render and live in the gitignored `src/data/facts.pending.ts`. No page is a placeholder any more; if one returns, it states no fact.
- **Fixed wordings:** the name is 張勝雄. "First Chinese-American" council member (1994) and mayor (2003); never "first Asian American" or 首位亞裔. Council 1994–98 and 2000–04; mayor April–July 2003. The Ph.D. is omitted from this site.
- **Arcadia History Collection:** link item permalinks only, never a search-results URL. Only the three permitted photos (`library-groundbreaking.jpg`, `city-council-chambers-1.jpg`, `city-council-chambers-2.jpg`) may be used, with the credit "Courtesy of the Arcadia Public Library, Arcadia History Collection" / 「照片由 Arcadia 公共圖書館提供（Arcadia History Collection）」.
- **Photos:** strip all metadata on export; never publish any file on the `BLOCKED` list of shengchangmd's `scripts/prepare-photo-assets.sh`; originals stay gitignored (`src-photos/`, `src-documents/`). After any `sips -r`, reset the EXIF Orientation tag and check in a real browser.
- **Gallery:** `noindex`, unlinked, out of the sitemap, and without `/photo/<id>/` share pages until the single flag `FAMILY_PUBLIC` is set (Task 11).
- **Colors:** the seal paints with `--seal` through an alpha mask; one file serves both themes, never a per-theme PNG pair. Never hardcode a text color on a colored surface.
- **Workflow:** branch, then PR. Never push to `main`; never merge without Jimmy's explicit word. Never `git switch` in a checkout you do not own: copy from another repo's `origin/main` with `git archive`.

## Conventions and traps

*Carried over from minmeychang where they still apply.*

- **Archive categories and pages:** the categories are `recognition` and `family`, each shown on its own page by `<Archive category=…>` as a flat grid in file order. `categoryPages` in `src/data/archive.ts` lists `recognition`. `Archive.astro` requires the `category` prop: minmeychang's multi-section archive layout (section bar, decades, "Recently added", moved-link redirects) was removed because no page used it. Keep every category in `archiveCategoryOrder`, or the admin editor stops listing it.
- **One photo on two pages:** list the id in `alsoShownOn`. Never add a per-entry field for this, because the admin editor writes back only `EDITABLE_KEYS` (`scripts/admin/archive-io.mjs`), so the field would vanish on the next save.
- **Large text:** readers use enlarged text on 320–360px phones. After any layout change, run `npm run build && npm run test:e2e`: `tests/e2e/large-text.spec.ts` covers every page × 4 widths × 3 text sizes, and the navigation and share specs cover the top row and sharing. The phone menu (`.nav-grid`) and header controls (`.control-button`) are capped at 16px text on purpose, so they stay in a few columns and fit at 1.6×. Sizing them in rem lets them grow with `--type-scale` and overflow at 320–360px.
- **Contrast:** `tests/e2e/contrast.spec.ts` measures the rendered WCAG contrast of every visible piece of text against what is actually painted behind it, on every route in both languages (the gated family page included), in both themes, at rest and with each link and button hovered (AA: 4.5:1, or 3:1 for large text). The shared helper is `lowContrast()` in `tests/e2e/helpers.ts`. `tests/styles/contrast.test.ts` checks token pairs and cannot see which token a component paints on which surface: that is how shengchangmd's sticky call bar shipped `--brand` text on a `--brand-fill` bar at 3.06:1 in dark mode with every token test green (shengchangmd PR #104). Text over a photograph is skipped, since its background is not a CSS color. `aria-hidden` text is measured: it is hidden from screen readers, not from eyes.
- **CSS cascade:** `src/styles/global.css` is unlayered, so it beats Tailwind v4's utilities (which live in a layer) whatever the specificity. A Tailwind class on an element `global.css` also styles silently loses; put that rule in `global.css`. A modifier class such as `.share-button--quiet` has the same specificity as its base rule, so it must come after the base rule and after the base rule's `:hover`.
- **Sharing a photo:** share buttons send `/photo/<id>/`, built by `photoSharePath()` in `src/data/photo-links.ts`, never `/<page>#<id>`. Messaging apps drop the `#…` part, so every preview would fall back to the generic site card. Those pages forward to the photo and stay noindex and out of the sitemap. Today they exist for the 23 recognition photos in each locale, and for no family photo while `FAMILY_PUBLIC` is false. The three Arcadia photos' share pages carry the library credit.
- **The association's Chinese name:** zh-hant pages say 亞凱迪亞華人協會, never the English "Arcadia Chinese Association" (owner, 2026-12-07; the association's own 2026 gala flyer prints it). The name lives in `ui.ts` as `acaName`. A caption that transcribes a photographed banner keeps the banner's words: `speech-arcadia-new-year` says Arcadia 華人聯誼會 because that's what the 1980s banner reads. `tests/data/chinese-copy.test.ts` fails on the English name in any rendered Chinese string.
- **Facts and sources:** a `confirmed` fact's `source` must lead with a document. A claim attributed to a family member is the `family` tier, with a date. A value in shengchangmd's `practice.ts` is not a source by being there: anything from its first scaffold (`441f55e`) that no owner record re-supplies stays off this site (that is why `family-physician` carries no 1978).
- **Coordinates and addresses:** no tracked text file may contain a lat/lon pair (`tests/docs/no-coordinates.test.ts`). Describe a location ("the house's GPS coordinates"); never paste the numbers, not even redacted to a few digits.
- **New Chinese characters** need `npm run fonts`, or they render as empty boxes. The font coverage test catches this. The source font `src-fonts/NotoSerifTC-Regular.otf` is gitignored and not in the repo; copy it in from a sibling checkout to regenerate.
- **`verify-no-notes` positive control:** `CONTROL_FACT_ID` in `scripts/verify-no-notes.mjs` must name a fact whose English a page renders, or the build fails. It is `council-terms` since Task 4: a full sentence that reaches the page only through the timeline's render of that fact. Do not point it at a fact whose text also arrives some other way (`chinese-name` did, via `siteName`), or the control passes with no fact rendered.
- **Seal and favicon (Task 2):** the seal is `src/components/NameSeal.astro`, an alpha mask (`public/images/chop-mask.png`) painted with `--seal`; one file serves both themes. The favicon is two PNGs (`favicon.png`, `favicon-dark.png`), copied byte-for-byte from the practice site. Touch icons, the web manifest and `og:image` are still not shipped (no source artwork). Her `build-name-seal`, `build-favicon` and `build-touch-icons` scripts were removed.
- Run `npx vitest run` from the repo root, never with `--root /`. When reading results, grep `Test Files` as well as `Tests`, because an import-time failure only shows up in the first line.
- **Merging:** a bare `gh pr merge N --squash --delete-branch --admin`, only on Jimmy's explicit word, after CI is green on the PR's head SHA.

## Project

- **Stack:** Astro 7 static site, Tailwind v4, TypeScript, Vitest. Bilingual (English and Traditional Chinese, `/zh-hant/…`). Hosted on GitHub Pages at https://life.shengchangmd.com; `deploy.yml` deploys on push to `main` after typecheck, tests, build, build-output tests and Playwright pass, and `ci.yml` runs the same checks on every PR.
- **Branch protection:** `main` is protected (2026-12-01). A GitHub ruleset ("Protect main", repo Settings → Rules) requires a pull request and a green `check` job from `ci.yml` before anything lands on `main`, and blocks force-pushes and deleting the branch. No one can bypass it, admins included: agents act through the owner's own GitHub account, so an admin bypass would be theirs too. In a real emergency, switch the ruleset off in Settings → Rules and back on afterward.
- **Run the app:** `npm run dev` (port 3180). Built preview: `npm run build && npm run preview`.
- **Run the tests:** `npx vitest run`. Typecheck: `npm run typecheck`. The build runs the postbuild guards (`verify-css`, `verify-no-notes`).
- **Browser tests:** `npm run build && npm run test:e2e` (Playwright, Chromium and WebKit, `tests/e2e/*.spec.ts`, config in `playwright.config.ts`). It starts the preview server itself. Known traps: `docs/solutions/test-failures/playwright-e2e-traps.md`.
- **Where things live:** pages in `src/pages` (and `src/pages/zh-hant`), the page list in `src/i18n/routes.ts` (six routes: home, story, timeline, recognition, videos, family), UI strings in `src/i18n/ui.ts`, content data in `src/data/*.ts` (`facts` thirteen confirmed facts, `timeline` eleven entries (an entry's optional `link` may only mark words its fact already says, in both languages; tests/data/timeline.test.ts), `figures` three, `archive` 23 recognition and 83 family photos, `videos` three, `links` the outside profiles the Story's Links section and the Person `sameAs` read, plus `acaGalaPost`, the Chamber's 44th-gala post the Story and timeline link; `media` is still empty), components in `src/components`, tests in `tests/`.

## Communication rules

- End every task with a summary of 5 lines or fewer: what changed, what was tested and how, what is NOT tested, risks, and decisions needed from me.
- Don't dump long logs or full files unless I ask.
- When you need my input, ALWAYS use the AskUserQuestion tool. Never ask open-ended questions in chat.
- Before any non-trivial change, state your assumptions in one line. Ask first if a wrong guess would waste real time.
- Start bigger tasks in plan mode.

## Testing rules

- Before building a feature, turn each acceptance criterion in the spec into a test, and show me the test list first.
- Tests must fail before the feature exists and pass after it's built.
- Never edit a test just to make it pass without telling me why.
- Every feature needs a Playwright end-to-end test for its main user flow. *Specs go in `tests/e2e/`. For anything that waits on scrolling, poll the condition (`expect.poll`); fixed waits and `toBeInViewport` were both flaky here.*
- Run the full test suite and show me the results before saying a task is done.

## Architecture rules

- Each feature lives in its own folder (e.g. /features/<name>) with its own UI, logic, data access, and tests.
- Never import from another feature's internals, only from its public index file.
- Shared code goes in /shared.
- Ask me before changing anything outside the current feature.
- New features get a new module, not more code added to an existing one.

*How these apply here (2026-11-30). There are no feature folders yet (minmeychang's only one, Numerology, was her content and was not copied). Three things in this repo constrain any future ones:*
- *Astro routes must stay in `src/pages/`. A feature's page files stay there as thin wrappers that import from the feature folder.*
- *The font build and its coverage test share one list of folders to scan for Chinese characters (`scripts/font-scan.mjs`, which already includes `src/features` and `src/shared`). Any other new source folder must be added there, or its Chinese text renders as empty boxes while every test still passes.*
- *Updating `STATUS.md`, `routes.ts` and `ui.ts` for a new page is expected, not "outside the feature". Say so in the summary rather than asking each time.*

## Workflow rules

- Commit after every working step with a clear message.
- Before finishing, list the files you touched and what else could be affected.
- Never put secrets in code. Use .env, and make sure it's in .gitignore.
- Add logging to new features. *This is a static site with no server: logging means clear messages from build scripts, plus the CI logs. No third-party tracking on the page without asking me.*
- Read /docs/decisions.md before changing architecture, and add a line for each new decision.

## Second-opinion review

- When I ask for a review, review as if you didn't write the code. Report only bugs, security holes, or data-loss risks, each tied to a spec requirement or a failing test. No style nitpicks.
- External reviewers (like Codex) are read-only. Only Claude Code edits code.

## Lessons learned

- (add one line each time you make a mistake I have to correct)
