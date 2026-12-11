# Contributing a new reading

Use this checklist to add a reading to the gallery. [SKILL.md](SKILL.md) defines the reading workflow, [evals/reading-quality.md](evals/reading-quality.md) defines its quality gates, and [references/renderer-format.md](references/renderer-format.md) defines the renderer contract. Use Node.js 20 or newer and run `npm ci` from the repository root.

## 1. Read and author the source

- Audit source: `examples/<slug>-deep-read.md`, beginning with `<!-- paper-reading-lang: … -->`, an optional theme line, and an explicit `<!-- paper-reading-mode: brief -->` or `<!-- paper-reading-mode: deep -->`. The legacy filename convention remains the same for both modes so published links stay stable. An optional `<!-- paper-reading-minutes: N -->` line replaces the reading time the renderer estimates for the hero, for a page whose hands-on work the text count cannot see.
- Declare each gallery entry's actual depth. Deep entries must complete [references/deep-reading.md](references/deep-reading.md), keep a source-to-explanation coverage record in the audit source, and reach 3 in every applicable quality dimension. A mode marker alone does not establish depth. [DPO](examples/dpo-deep-read.md) (English) and [Rollback](examples/rollback-deep-read.md) (Chinese) are Deep examples.
- Record the exact paper title, version or date, source URL, and any missing coverage. Link the reading's own arXiv source to the audited version in the body as well as the catalogue. Identify results from other versions explicitly.
- Original figures and redraws: keep inputs in `examples/assets/`, identify their source locations, and distinguish original excerpts from author-created teaching examples. See [references/figure-extraction.md](references/figure-extraction.md).
- Record the interaction decision (why an interactive view helps, or why a static view suffices) in a Markdown comment in the audit source.
- When useful, add a few paper-specific understanding checks: reconstruct a mechanism, apply it to a small example, or distinguish evidence claims. The native `paper-check` block reveals answers without JavaScript; see [references/learning-checks.md](references/learning-checks.md). Keep the main explanation available without answering questions. These are learning aids, not measured comprehension scores.

For a private working draft, `npm run init:reading -- --help` shows how to create a new directory with `reading.md`, `brief.md`, and `assets/`. The initializer marks the source unfinished and refuses an existing destination. It does not fetch a paper, author a reading, or render HTML. Complete and check that draft before adapting it into a gallery source.

## 2. Render

```bash
npm ci
npm run doctor
npm run build:examples
npm run check:examples
```

`doctor` uses a small synthetic fixture to check the renderer, math fonts, and embedded assets. It does not validate a paper. `build:examples` discovers every `examples/*-deep-read.md` and renders it into `docs/`; no per-reading package script is needed. `check:examples` rebuilds in a temporary directory and rejects stale generated pages. Do not edit the generated HTML by hand.

Both example commands warn when a reading exceeds 5 MiB and list up to three of its largest embedded images by their contribution to the HTML. Use the image labels to find the source assets and follow the [encoding guide](references/figure-extraction.md#encoding-and-size). After rebuilding, inspect the smallest figure labels at reading and zoomed sizes. The size warning is advisory so figures that need more detail can keep it.

## 3. Register the reading

- [readings.json](readings.json): append one entry (`slug`, `title`, `lang`, `mode`, `tool`, `arxiv`, or `url` for a source that is not on arXiv, `date`, `pinned`, `tags` for the catalogue topic filter, `summaryEn`, `summaryZh`) at the end of the chronological array. It is the single source of truth for the published readings. `mode` is `brief` or `deep` and must agree with the audit source's header; `build:readings` checks this.
  Set `arxiv` to the versioned ID used in the audit source, such as `1706.03762v7`. Set `date` to the reading's creation date in `YYYY-MM-DD` format. Both catalogues display that date on the card.
- [evals/reader-tasks.md](evals/reader-tasks.md): add paper-specific reader questions and an answer key following the existing entries. These evaluation tasks are separate from the optional checks embedded in the reading.
- Do not hand-edit the reading lists in the READMEs. `npm run build:readings` regenerates the capped index (pinned entries plus the most recent, six bullets total) between the `readings-index` markers in both READMEs. The two catalogue pages render every entry from the same JSON.

The homepages link to the English and Chinese catalogues at `readings.html` and `readings-zh.html`. The catalogues default to newest-first order by the `date` in `readings.json`, with later registry entries first when dates tie. The initial view shows twelve readings per page with numbered page jumps and URL query state persistence. Applying a language, source-type (papers vs engineering posts), Brief/Deep, or topic filter, or entering a search, groups matches by primary topic, keeping newest-first order within each group. Clearing every filter or using Reset restores the chronological view. Titles open the reading directly, and native disclosures reveal summaries. Without JavaScript, every entry remains accessible in chronological order and summaries still expand. New entries in `readings.json` join search and pagination after rebuilding.

The static homepage uses the official [BoardUI](https://github.com/BoardUI/boardui) Button/ButtonLink source in `components/`, its semantic tokens and composite typography in `styles/`, and `utils/cx.ts`. `scripts/build-site-ui.tsx` renders these controls during the docs build; no React runtime ships to visitors. Edit `styles/site.css` for the homepage layout, branding tokens, responsive rules, and print behavior. `build:docs` compiles it to `docs/style.css`; `check:docs` checks CSS and HTML freshness. Website tooling is pinned as development dependencies and omitted from the lightweight skill package. Upstream source attribution and checksums are in `styles/BOARDUI.md`.

If the featured reading changes mode, update both README image descriptions and the badge and caption in `docs/assets/atlas-preview.svg`. Export the 1200 by 800 social preview `docs/assets/atlas-preview.png` from that same SVG. Verify both homepages, the catalogue entry and the reading page against the registered mode.

Rebuild the generated files:

```bash
npm run build:readings
npm run build:docs
```

## 4. Verify the reading and generated files

```bash
npm test
npm run check:readings
npm run check:examples
npm run check:docs
npm run check:audit
```

`check:audit` compares the HTML pages in `docs/` with the Markdown reports at the root of `reports/`; run `npm run build:audit` after changing those reports. Commit generated pages together with their inputs.

Apply the reading-quality gates to the actual source and HTML: check equations, numeric claims, figure context, experiment conditions, claim-to-evidence links, and source coverage. Inspect the page in a browser at wide and narrow widths and with scripts disabled. Automated structural checks do not certify scientific correctness. Label AI-assisted source checks as such and record their coverage and unresolved discrepancies. Neither AI answers nor embedded answer disclosures constitute an independent human comprehension study.

Before releasing a new reading or substantive claim revision, complete the [headline evidence check](evals/reading-quality.md#headline-evidence-before-publication). Commit the record in the Markdown audit source. Check the generated page and both summaries against it before publishing.

When changing depth, source-access, or audience rules, replay the three [Skill run tests](evals/skill-runs.md) and inspect the resulting readings against their source and acceptance criteria.

## 5. Verify a lightweight installation

```bash
npm run pack:skill
```

The local build produces `dist/paper-reading/` with a SHA-256 `manifest.json` and, when system `tar` is available, `dist/paper-reading.tar.gz`. It includes runtime scripts, their helpers, references, assets, the small doctor fixture, `package.json`, and `package-lock.json`. It excludes the gallery, website, tests, and installed dependencies. Existing outputs are refused; use `npm run pack:skill -- --out <new-output-parent>` to keep earlier builds.

Copy the whole generated runtime tree to a new, temporary location, run `npm ci` and `npm run doctor` there, and test a starter with `npm run init:reading -- --help`. Do not copy only `SKILL.md`, omit the lockfile, or modify an active personal skill directory as part of a package test. A local archive is not a published release, and a local website build is not a deployment.

## Standalone tutorials

The independently readable driving tutorial is maintained in `guides/driving-data-learning/`, separate from the paper gallery count. `npm run build:guides` generates its public HTML, source download, sharing preview and explicit experiment ZIP; `npm run check:guides` checks byte-for-byte freshness. This build requires Python 3 for standard-library ZIP creation; installed Skill runtime does not. Keep the public bundle allowlist narrow, pin tested dependencies, and do not add private audit archives or downloaded papers. Verify downloads by extracting and running the teaching labs before publication.
