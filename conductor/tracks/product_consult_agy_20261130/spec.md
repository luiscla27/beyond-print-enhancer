# Spec — `product_consult_agy_20261130`

**Status:** OPEN
**Created:** 2026-12-01
**Type:** product / external-consultation disposition (shell track — spec + plan + registry only, no product code in this change)
**Reference doc (source of truth):** `docs/consultation_agy_neon_xhigh_20261130.md`

## Reference-doc gate

Per the conductor-protocol pre-implementation guideline review, the authoritative reference
doc for this track is read and cited, not re-derived:

- **Reference doc:** `docs/consultation_agy_neon_xhigh_20261130.md` — "External consultant
  review — AGY gemini-4-neon-xhigh (2026-11-30)", 313 lines, 50 numbered items, each carrying
  the consultant's four fields (`To-do` / `Why` / `How` / `Gate`).
- **Declared inputs of that review (doc header, lines 3–7):** the video walkthrough
  `test-results/video-walkthrough/walkthrough.mp4` (63 s, 15 narrated stops), the vision &
  goals brief `temp/agy_consult_20261130/agy_brief.md`, and a read-only pass over `README.md`,
  the `js/` module map and `test/video_walkthrough.spec.js`.
- **Declared deliverable contract (doc line 9):** exactly 50 to-do items ranked by impact —
  ~15 quick UX wins, ~20 structural, ~10 verification/process, ~5 strategic; verified 50/50/50/50
  field-complete.
- **Consultant's own priority sentence (doc line 13, verbatim intent):** *"Prioritizing print
  fidelity, undo/autosave integrity, real-DOM verification, and architectural simplification
  will deliver far more player value than further LLM-judge calibration or CSS `!important`
  layering."*
- **Supporting rules read for this shell:** the `conductor-protocol` skill (track registry,
  spec/plan contract, GATE 2 Muse 3-review, seal, housekeeping, git-local-only), the `conductor`
  section of `vendor/AGENTS.md`, and the housekeeping-guard `**Status:**` marker convention in
  `vendor/housekeeping_guard.py`.

### Sequencing-source fidelity note (recorded, not hidden)

The mission brief for this shell describes "its own P0/P1/P2 sequencing section" and
"what-not-to-build rulings". **The committed reference doc contains neither as a separate
section** — it ends at item 50's `Gate` line (line 313); there is no trailing sequencing or
do-not-build heading, and no `P0`/`P1`/`P2` token appears anywhere in the file. The
`temp/agy_consult_20261130/response.txt` raw reply was checked for the same and also contains
only the 50 items. Consequently the P0/P1/P2 assignment in this spec is a **derived** tiering —
built from (a) the doc's ranked-by-impact order (items 1–50), (b) the doc's own impact statement
at line 13, and (c) the per-item `Gate` fields — and every tier below names the item numbers it
covers so the derivation is auditable against the doc. Do not cite "the doc's sequencing
section" as if it existed; cite this section.

## Audit Evidence

This track is itself the filing of an external audit. The raw verdicts:

- **Source log files:**
  - `docs/consultation_agy_neon_xhigh_20261130.md` — the committed, field-complete 50-item
    consultation record (primary evidence).
  - `temp/agy_consult_20261130/response.txt` — the consultant's raw 50-item reply
    (75,865 bytes), 297 lines, items `### 1.`–`### 50.` only, no sequencing section.
  - `temp/agy_consult_20261130/agy_brief.md` (8,536 bytes) — the vision & goals brief the
    consultant scored against (Goal #1 "print output is the product", Goal #2 "zero-effort
    default", architecture goal "`main.js` is the orchestrator only, no monolith").
  - `temp/agy_consult_20261130/frames/` — 3 s-density frame extracts the consultant cross-checked.
  - `test-results/video-walkthrough/11-print-media.png`, `01-enhanced-sheet.png`,
    `04-layout-tools.png`, `05-shape-added.png`, `06-shape-dragged.png`, `08-high-contrast.png`,
    `14-turned-off.png`, `15-final.png` — the visual evidence cited by the findings.
- **Consultant's overall verdict (doc line 13, abridged verbatim):** the product "has an
  unusually disciplined verification culture and a rich set of layout-arrangement features, yet
  its core print-first promise is currently undercut by severe screen-to-print WYSIWYG
  divergence, a broken default template, and glaring contrast and truncation bugs visible in the
  first second of the walkthrough."
- **Gate-integrity verdict (doc line 13):** `G-CONTRAST`, `scripts/release_gate.js` and
  `test/video_walkthrough.spec.js` "pass green despite 1.1:1 contrast failures, space-broken
  print CSS selectors, and 161 permanently flag-gated pending cases because they inspect
  synthetic markup, narrow `js/` diffs, or error-swallowing scripts rather than real mounted
  chrome and PDF output."
- **Per-source finding counts (doc line 9):** ~15 quick UX wins, ~20 structural,
  ~10 verification/process, ~5 strategic; 50 items, all four fields present.
- **Named measured defects, with the doc's own numbers:** site background JPEG bleeds into print
  in standard mode (item 1, `js/print_styles.js#L844-L846` vs `#L1805-L1906`); locked shapes
  `opacity: 0.5` on screen snapping to `opacity: 1 !important` + `z-index: 2000` above sections
  in print (item 2); default Archer template header at `(0,0)` over `INTELLIGENCE`, scrambled
  ability order, clipped `LANGUAGES`, `"id": "undefined"` on shape #13, bundled personal
  `spell_cache` (item 3); `.be-ctl-tray-more` ~1.2:1 (`#000` on `#191410`) (item 4); HC
  `Color Picker` ~1.1:1 (`#D8CBAC` on `#F2D79A`, specificity `0,2,2` over `0,2,0`) (item 5);
  `suppressResizeEvents()` drops the extension's own `resize` listeners at boot (item 6);
  `14` of `22` section chips and `6` indistinguishable `Archer Emblem` entries unlabeled
  (item 15); `FETCH_CHARACTER_DATA` passes `request.url` straight to `fetch()` with no sender or
  URL check (item 16); `main.js` still 2,900 lines with `ui_theme.js` / `layer_manager.js` /
  `controls.js` each over 2,100 (item 38); `161` of `431` browser e2e cases (37%) permanently
  self-skip and `release_gate.js` requires only `6` of `67` specs (item 28); five silently broken
  walkthrough stops (item 27).
- **Prior internal audits this track must not contradict:** `conductor/tracks.md` rows for
  `ai_arrange_improvement_20261103` and `ai_arrange_repair_20261121` (the latter CLOSED with
  AC-1/AC-3/AC-4/AC-5 unmet — the calibration-instrument story the consultant's item 42
  explicitly supersedes). Those folders are read-only for this track.

## Problem statement

Beyond Print Enhancer's product promise is print fidelity: what the player arranges on screen is
what lands on paper, and the arrangement is safe to attempt. The consultation establishes that
the promise is currently broken at four joints. (1) **Screen-to-print divergence** — site
background artwork prints, Shapes layers re-stack above Sections in print only, editor chrome
(seams, border-refine HUD, drop indicators, drag guides) leaks onto paper, and Sections and
Shapes scroll independently, so the printed artifact cannot be predicted from the canvas.
(2) **A broken zero-effort default** — the bundled Archer template overlaps its header onto
`INTELLIGENCE`, ships abilities out of canonical order, clips `LANGUAGES`, carries
`"id": "undefined"` and leaks a real player's `spell_cache` to every install. (3) **Integrity
loss on destructive and reversible actions** — no Redo, Undo not autosaved, four mutation
surfaces bypass Undo/Autosave entirely, backup snapshots serialize stale IndexedDB instead of the
live canvas, and `confirmDestructive()` can execute a destructive reset on `Enter` while `Cancel`
is focused. (4) **Verification that certifies the wrong thing** — `G-CONTRAST` measures synthetic
markup, the release gate reads narrow `js/` diffs, 37% of browser cases self-skip forever, the
walkthrough swallows its own failures, and IDs containing spaces emit invalid CSS that silently
disables `printHidden`/`printZIndex`.

The product consequence: the flagship gates report green while the very first second of the
walkthrough shows 1.1:1 contrast, truncated chrome, and a broken default sheet — so every
subsequent feature investment is being measured against an instrument that does not observe the
product. A secondary consequence is architectural: a 2,900-line `main.js` and an `!important`
specificity arms race make each fix raise the odds of the next regression, and an unvalidated
MV3 message handler plus raw `innerHTML` interpolation put authenticated host-origin fetching and
homebrew-authored markup in the privileged path.

## Scope of this track

Disposition and execution of the 50 consultation items, grouped and sequenced below. This track
is launched as a **shell**: this change creates only the spec, plan, metadata and registry row.
No product code, tests, assets, `manifest.json`, or `docs/` content is modified here, and the
`ai_arrange_*` tracks and `vendor/` are out of bounds.

## Item grouping and sequencing (P0 / P1 / P2)

Derived per the fidelity note above. Item numbers are the doc's own `### N.` headings, which are
already ordered by the consultant's impact ranking; the tiering preserves that order within each
tier. All 50 items are accounted for exactly once: P0 = 1–18, P1 = 19–30, P2 = 31–50.

### P0 — print fidelity, default-experience integrity, undo/autosave safety, real-DOM gates (items 1–18)

| # | Item (doc heading) | Domain |
|---|---|---|
| 1 | Strip D&D Beyond site background artwork unconditionally in `@media print` | print fidelity |
| 2 | Reconcile screen-vs-print Shapes layer opacity and z-order for true WYSIWYG | print fidelity |
| 3 | Repair the default Archer template layout, missing header, ability order, and leaked spell cache | zero-effort default / privacy |
| 4 | Restore WCAG AA ink contrast and clear state cues on `More` disclosure buttons | a11y contrast |
| 5 | Fix the High Contrast specificity bug rendering `Color Picker` pale-on-gold (~1.1:1) | a11y contrast |
| 6 | Stop `suppressResizeEvents()` from silently dropping the extension's own `window.resize` listeners | runtime correctness |
| 7 | Unify Sections and Shapes under one shared scrollport so ornaments move with the sheet | WYSIWYG canvas |
| 8 | Escape section IDs in generated print CSS and stop producing space-containing Ability IDs | print CSS correctness |
| 9 | Rewrite `G-CONTRAST` to audit the real mounted extension DOM instead of synthetic markup | gate integrity |
| 10 | Exclude resize seams, border-refine HUD, and drag guides from `@media print` | print chrome leakage |
| 11 | Fix Layer Management header clipping (`LAYER MANAGEMENTMinimiz`) | chrome geometry |
| 12 | Migrate `confirmDestructive()` to `Modals.__createModal` and fix Enter-on-Cancel destructive execution | destructive-action safety |
| 13 | Add a Redo stack (`Ctrl+Y` / `Ctrl+Shift+Z`) and autosave after every Undo/Redo | undo integrity |
| 14 | Close Undo and Autosave blind spots across Properties, Resize, Filters, and Templates | undo integrity |
| 15 | Fix opaque section and duplicate shape labels on the 2026 D&D Beyond DOM | 2026-DOM support |
| 16 | Lock down `FETCH_CHARACTER_DATA` in the service worker to D&D Beyond API origins and extension senders | security |
| 17 | Replace raw `innerHTML` string interpolation in character header and spell cards and harden `getCharacterId()` | security / injection |
| 18 | Snapshot live DOM state rather than stale IndexedDB inside `createBackupSnapshot()` | recovery integrity |

### P1 — chrome polish, authoring controls, gate hardening, payload hygiene (items 19–30)

| # | Item (doc heading) | Domain |
|---|---|---|
| 19 | Fix left sidebar header truncation (`BEYOND P...`), misleading `×` minimize glyph, and dangling `TEMPLATES` chip | chrome polish |
| 20 | Disambiguate the two `Add Shape` buttons and remove redundant 5-control visibility clutter per layer | chrome polish |
| 21 | Add configurable Paper Size (Letter / A4) and Orientation (Portrait / Landscape) with dynamic page guides | authoring control |
| 22 | Complete the Properties Panel for Shapes and add manual section print-visibility + W/H controls | authoring control |
| 23 | Remove the `scale(1.02)` sidebar hover jump and standardize Canvas Filters icons, spelling, and Hue reset | visual language |
| 24 | Re-bind `PanelResize` after `LayerManager.rebuildPanel()` and persist `panelWidths` in Settings Export/Import | runtime correctness |
| 25 | Fix `AI Settings` base-URL dead-end, false `"No key stored."` feedback, stale model defaults, and inert `AI Arrange` CTA | AI wiring |
| 26 | Re-theme, reposition, and upgrade the `Border Refine` floating HUD | visual language / HC |
| 27 | Fix silent step failures in `test/video_walkthrough.spec.js` and assert post-conditions at every stop | gate integrity |
| 28 | Promote print-output and high-contrast audits out of the 161 flag-gated `pending` cases into the mandatory release gate | gate integrity |
| 29 | Expand `release_gate.js` freshness and dirty-tree checks to cover manifest, catalog, templates, and assets | release integrity |
| 30 | Build a multi-archetype offline HTML fixture matrix for fast, deterministic browser gating | test infra |

### P2 — accessibility depth, architecture, feature growth (items 31–50)

| # | Item (doc heading) | Domain |
|---|---|---|
| 31 | Regenerate Templates chooser thumbnails, remove duplicate confirm buttons, and hide inactive catalog stubs | chrome polish |
| 32 | Deduplicate repeated inline `borderSvg` payloads via a layout-level `borderLibrary` dictionary | storage / payload |
| 33 | Migrate Shape Picker onto `Modals.__createModal` and fix its scrollbar, grid density, and tag taxonomy | modal standardization / a11y |
| 34 | Replace the 600-div `huePicker` popup with a keyboard-accessible, viewport-clamped Hue/Tint control | a11y |
| 35 | Make Undo History interactive (click-to-revert) and add keyboard accessibility to Context Menus | a11y / undo UX |
| 36 | Move AI API hosts to `optional_host_permissions` and fix `manifest.json` icons and title typo | permissions / manifest |
| 37 | Clarify the fragmented 4-way persistence UX and surface live autosave status | persistence UX |
| 38 | Decompose the remaining 2,900-line `js/main.js` monolith and unify duplicated runtime helpers | architecture |
| 39 | Adopt CSS `@layer` buckets to dismantle the `!important` specificity arms race | architecture / CSS |
| 40 | Add an ASCII/escape static lint gate to prevent Chrome content-script UTF-8 mojibake | gate integrity |
| 41 | Fix duplicate Mocha test titles in `spec_pending.json` and `browser_gate.js` `--compare` map collisions | test infra |
| 42 | Replace noisy LLM-as-judge AI Arrange scoring with deterministic layout-geometry metrics | measurement / AI |
| 43 | Add an automated chrome truncation and sheet-content overflow audit to the browser gate | gate integrity |
| 44 | Upgrade section corner resizing to Pointer Events with a live dimension pill and readable Undo labels | direct manipulation |
| 45 | Enforce script-load-order parity and template/asset byte budgets in `npm test` | release integrity |
| 46 | Add a one-click on-canvas "Print Preview" mode mirroring exact `@media print` pages | feature |
| 47 | Ship a multi-archetype, semantic-slug built-in template library replacing empty catalog stubs | content |
| 48 | Add multi-section selection plus Align, Distribute, and Match-Width layout tools (non-AI) | feature (non-AI) |
| 49 | Expand BYOK AI to user-approved local/OpenAI-compatible and Gemini endpoints with presets and non-blocking preview | AI feature |
| 50 | Introduce shareable, character-agnostic Theme & Layout Packs with dry-run import preview | feature / privacy |

## Goals

1. **G1 — Print fidelity restored and provable.** No site artwork, editor chrome, or
   screen-only layer ordering survives into print media; what the canvas shows is what prints,
   verified against real mounted chrome and PDF output rather than synthetic markup.
2. **G2 — Zero-effort default.** A first-load install of the bundled Archer template presents a
   correct, canonical, non-overlapping, privacy-clean sheet with real labels.
3. **G3 — Reversibility and recovery integrity.** Undo/Redo are symmetric, autosaved, complete
   across every mutation surface, and destructive paths cannot fire by keyboard accident; backups
   capture the live canvas.
4. **G4 — Gates observe the product.** `G-CONTRAST`, the release gate, the browser gate and the
   walkthrough fail when the product is visibly broken; flag-gated self-skips are eliminated from
   the mandatory path.
5. **G5 — Security and privacy floor.** No unvalidated remote fetch in the MV3 background, no
   raw interpolation of authored content into `innerHTML`, no PII in bundled assets, and eager
   AI host permissions removed.
6. **G6 — Architecture debt paid down without a rewrite.** Orchestrator-only `main.js`, one
   shared runtime helper layer, explicit CSS layering instead of `!important` escalation, bounded
   template/asset payloads.
7. **G7 — Product growth stays inside the arrange-and-print contract** (paper/orientation,
   manual layout tools, template library, preview mode, shareable packs, BYOK breadth) with each
   item carrying a deterministic, non-LLM verification gate.

## Acceptance Criteria

Each criterion is falsifiable; the stated fail condition is the test. AC numbering is stable for
`housekeeping_guard.py seal --track product_consult_agy_20261130`.

**Coverage cross-check (read from the `*Covers items:*` lines below):** AC-1 1,2,10 · AC-2 3 ·
AC-3 4,5,9 · AC-4 6,7 · AC-5 8 · AC-6 11,19,20,23 · AC-7 12,13,14,18,37,44 · AC-8 15 · AC-9 16,17,36 ·
AC-10 27,28,29,45 · AC-11 30,41,43 · AC-12 21,22,24 · AC-13 33,34,35 · AC-14 32,38,39,40 ·
AC-15 25,26,42,49 · AC-16 31,46,47,48,50 · AC-17 and AC-0 = track governance. Union = items 1–50,
each exactly once, so the 50→17 collapse drops no consultation item. Because an AC can span tiers
(AC-7 carries P0 items 12/13/14/18 and P2 items 37/44; AC-10 carries P1 27/28/29 and P2 45), the
phase→criterion mapping in `plan.md` and `metadata.json` is by intersection, not exclusive ownership.

- **AC-0 (the shell is a shell).** This track's creating commit adds only
  `conductor/tracks/product_consult_agy_20261130/{index.md,spec.md,plan.md,metadata.json}`, one row
  in `conductor/tracks.md`, and one `CHANGELOG.md` entry — no file under `extension/`, `js/`, `test/`,
  `scripts/`, `docs/`, `vendor/`, `assets/`, `manifest.json`, or either `ai_arrange_*` track folder is
  modified, nothing is created under `temp/issues/`, exactly one local commit exists, and no push
  occurred. *Fails if:* the commit's file list names anything outside those paths, or the repo has a
  remote push after `8ee68ed`'s successor chain began.
- **AC-1 (print media is clean).** Under `emulateMedia({ media: "print" })` on a standard-mode
  (non-`hc-mode`) sheet, zero non-white outer-margin pixels are reported, `[data-be-chrome="true"]`
  plus `.be-panel-seam`, `.be-border-refine`, `#be-drop-zone-indicator`, `.be-drag-guides`,
  `.be-page-separator` have no visible bounding box, and screen-vs-print z-order/text-occlusion
  checks agree for Skills and Ability labels via `document.elementsFromPoint()`.
  *Fails if:* any of those assertions is red, or the audit still runs only behind `PRINT_AUDIT=1`.
  *Covers items:* 1, 2, 10.
- **AC-2 (default template is valid and privacy-clean).** A template-integrity unit suite over
  every JSON in `assets/templates/` reports zero `"undefined"` IDs, zero `spell_cache` entries,
  canonical `STR/DEX/CON/INT/WIS/CHA` ability order, and zero section bounding-box overlaps for
  the default Archer load, with first-load and print screenshots passing the visual-review gate.
  *Fails if:* any bundled JSON trips a rule or the first-load screenshot still overlaps a header
  onto an ability box. *Covers items:* 3.
- **AC-3 (contrast measured on real chrome).** `G-CONTRAST` mounts the production UI modules,
  expands every disclosure, and every visible text/icon control measures `>= 4.5:1` (large text
  and UI icons `>= 3:1`) in **both** base and `body.hc-mode`, including `.be-ctl-tray-more` and
  the HC `Color Picker`; the harness is wired into `npm run test:browser-gate` and required by
  `scripts/release_gate.js`. *Fails if:* the harness still measures a hand-written markup string,
  or any element falls below threshold in either mode. *Covers items:* 4, 5, 9.
- **AC-4 (resize and scroll semantics hold).** A viewport-resize Playwright test proves the
  extension's own `resize` handlers still fire after boot (`LayerManager.bindNarrowGuard`,
  `panel_resize`, `properties_panel`), and a scroll test proves
  `shapeRect.top - sectionRect.top` stays constant across an 800 px scroll.
  *Fails if:* either delta changes or a seam/narrow-guard handler is silent after
  `suppressResizeEvents()` runs. *Covers items:* 6, 7.
- **AC-5 (generated print CSS is valid).** With a legacy saved layout containing a
  space-producing fallback ID, `updatePrintStyles()` emits no invalid selector, `printHidden` and
  `printZIndex` still take effect, and an alias map resolves the legacy key to the sanitized ID.
  *Fails if:* a `#${section.id}` interpolation reaches the stylesheet unescaped, or an ability box
  marked `printHidden` appears in print media. *Covers items:* 8.
- **AC-6 (chrome text is never clipped).** No chrome control's rendered label is truncated at
  default sidebar width: `LAYER MANAGEMENT` and its collapse control, `BEYOND PRINT`, and the
  Templates affordance all pass a geometry collision / overflow assertion in e2e, and the collapse
  affordance is an icon with `aria-expanded` rather than a `×` glyph; the sidebar hover applies no
  `scale(1.02)` jump and the Canvas Filters row is icon-consistent, correctly spelled, with a working
  Hue reset.
  *Fails if:* any header button reports `scrollWidth > clientWidth` or overlaps a sibling.
  *Covers items:* 11, 19, 20, 23.
- **AC-7 (destructive and reversible paths are safe).** With `Cancel` focused, `Enter` resolves
  `false`; `Tab` never leaves the dialog; every listed mutation surface (Properties font/compact/
  auto-scale/border, corner resize, filter change/reset, template application, plus Undo and Redo)
  pushes exactly one Undo entry and calls `scheduleAutosave()`; a reload after `Ctrl+Z` restores
  the undone state; and `createBackupSnapshot()` records an unsaved drag position; corner resizing
  runs on Pointer Events with a live dimension pill and a readable Undo label; and the four
  persistence paths (autosave / save / backup snapshot / export) are distinguishable in the UI with
  a visible live autosave status.
  *Fails if:* any dialog still hand-rolls a global `Enter -> finish(true)`, any mutation bypasses
  `captureUndo()`/`destructiveGate()`, or a backup snapshot is built from stale IndexedDB while a
  live canvas is mounted; or an Undo row still reads `section-resize` where a name is available.
  *Covers items:* 12, 13, 14, 18, 37, 44.
- **AC-8 (2026 DOM labels resolve).** Against captured 2026 (`ddbc`) **and** legacy (`ct`) DOM
  snippets, zero section chips match `/^(Section|Ability|Box)\s+\d+$/` and repeated shapes render
  `#N` suffixes with thumbnails. *Fails if:* any selector set resolves only against the legacy DOM
  or duplicate shape rows remain indistinguishable. *Covers items:* 15.
- **AC-9 (privileged paths are validated).** `FETCH_CHARACTER_DATA` rejects `file://`,
  `http://localhost`, and any non-allowlisted host with `disallowed_origin` and enforces
  `sender.id === chrome.runtime.id`; spell-card and character-header rendering uses
  `textContent`/DOM APIs with a `DOMParser` allowlist carrying no attributes or event handlers;
  `getCharacterId()` resolves `/\/characters\/(\d+)/` on trailing-slash and `/builder` URLs;
  AI API hosts live in `optional_host_permissions`.
  *Fails if:* any security unit case passes, any markup path still interpolates authored HTML into
  `innerHTML`, or a non-allowlisted URL reaches `fetch()`. *Covers items:* 16, 17, 36.
- **AC-10 (the release gate cannot certify a broken build).** `npm run release:check` refuses
  certification when print-output or high-contrast specs are skipped or absent; the
  `DEFAULT_REQUIRED` set covers the print and HC audits instead of 6 of 67 specs; the permanent
  self-skip population in `spec_pending.json` is reduced to zero on the mandatory path; the
  freshness/dirty-tree check spans `manifest.json`, `catalog.json`, `assets/templates/`,
  `assets/shapes/`, `assets/thumbnails/`; the walkthrough spec fails on any step error with
  post-conditions asserted at every stop; and script-load-order parity plus template/asset byte
  budgets are enforced in `npm test`.
  *Fails if:* a run with skipped print/HC audits exits 0, or a walkthrough step swallows an error.
  *Covers items:* 27, 28, 29, 45.
- **AC-11 (gating is deterministic and offline).** A multi-archetype offline HTML fixture matrix
  drives the browser gate without a live D&D Beyond session, Mocha titles are unique so
  `browser_gate.js --compare` maps without collision, and an automated truncation + sheet-content
  overflow audit runs in the gate. *Fails if:* the matrix still needs a live authenticated page,
  two cases share a title, or the overflow audit is absent. *Covers items:* 30, 41, 43.
- **AC-12 (authoring controls exist and persist).** Paper size (`Letter`/`A4`) and orientation
  (`Portrait`/`Landscape`) drive dynamic page guides and the printed page box; Shapes have the
  Properties controls their sections have, plus manual print-visibility and W/H; `panelWidths`
  survive Settings export/import and the resize seam re-binds after `rebuildPanel()`.
  *Fails if:* either setting is cosmetic on print, or panel widths vanish across export/import or
  after a layer rebuild. *Covers items:* 21, 22, 24.
- **AC-13 (modal and popup standardization).** Shape Picker and the Hue/Tint control run on
  `Modals.__createModal` with focus trap and focus return, keyboard-operable Hue/Tint clamped to
  the viewport, no native bright-white scrollbar in the dark theme, and Undo History rows and
  context menus operable by keyboard (`Arrow*`/`Home`/`End`/`Escape`, `aria-expanded`).
  *Fails if:* any hand-rolled overlay lacks a focus trap or any control is pointer-only.
  *Covers items:* 33, 34, 35.
- **AC-14 (architecture ceilings hold).** `main.js` is under ~500 lines with the extracted
  `sheet_bootstrap` / `section_resize` / `merge_ops` modules and a single `js/runtime.js`
  (`safeLog`, `storageGet`, `storageSet`, `onWindowResize`) loaded first; a max-lines test enforces
  the ceiling; CSS uses explicit `@layer` buckets rather than new `!important` escalations;
  repeated `borderSvg` payloads are deduplicated through `layout.borderLibrary` with
  backward-compatible `borderSvgRef` resolution; an ASCII/escape lint gate blocks mojibake.
  *Fails if:* the line-count ceiling is exceeded, a new `!important` layering is the fix, or a
  legacy layout with inline `borderSvg` fails to apply. *Covers items:* 32, 38, 39, 40.
- **AC-15 (AI is measured deterministically and honestly).** AI Arrange scoring is replaced by
  deterministic layout-geometry metrics runnable via `npm run test:ai-layout-metrics`; `AI
  Settings` base-URL, key-state feedback, and model defaults reflect actual behavior; the
  `AI Arrange` CTA is live; BYOK covers user-approved OpenRouter / Gemini / local
  OpenAI-compatible origins behind `chrome.permissions.request()` with goal presets and a
  non-blocking Accept / Compare Original / Discard preview; Border Refine is themed, repositioned,
  HC-aware, Undo-integrated, and offers a visual old/new border comparison.
  *Fails if:* scoring depends on an LLM judge, or an AI setting silently does nothing.
  *Covers items:* 25, 26, 42, 49.
- **AC-16 (growth features stay in-contract and character-agnostic).** A one-click on-canvas Print
  Preview mirrors `@media print` page boundaries; the built-in template library ships
  multi-archetype, semantic-slug templates replacing empty catalog stubs; non-AI multi-select with
  Align / Distribute / Match-Width works without any BYOK key; shareable Theme & Layout Packs
  export semantic-slug relative positions with zero character HTML, `spell_cache`, PII or
  credentials, validated by schema/privacy unit tests and a cross-character round-trip, and apply
  only after a dry-run match summary gated by `destructiveGate()` + Undo; the Templates chooser shows
  regenerated thumbnails, exactly one confirm control, and no inactive catalog stub.
  *Fails if:* a pack round-trip carries any character-specific HTML/credential field, a template
  stub renders as selectable, or alignment tools require an LLM. *Covers items:* 31, 46, 47, 48, 50.
- **AC-17 (governance of this track).** The track is registered in `conductor/tracks.md` with a
  reference-doc citation; the four protocol files exist in the track folder (`index.md`, `spec.md`,
  `plan.md`, `metadata.json`) with `spec.md` carrying `## Audit Evidence` and `## Acceptance Criteria`,
  and `plan.md` carrying phase checkboxes, per-phase acceptance criteria and verification commands;
  `metadata.json` carries the `Status` marker fields and an explicit `deliberation` declaration with
  its reason; and `python vendor/housekeeping_guard.py check` is run (and reports no DEBT naming this
  track) before each commit made under this track. *Fails if:* the guard reports DEBT naming this
  track, or a phase is marked `[x]` without its verification command having been run. *Covers items:* track governance.

## Non-goals — what NOT to build

The ruling at doc line 13 is explicit that two directions are lower-value than the P0 work. Where
a non-goal conflicts with an item in the list, the item's own wording (as cited below) is the
bound; these rulings constrain *how far* the item is taken, not whether it is done.

- **No further LLM-as-judge calibration work.** The consultant rules that "prioritizing print
  fidelity, undo/autosave integrity, real-DOM verification, and architectural simplification will
  deliver far more player value than further LLM-judge calibration". This track therefore
  **does not** extend, re-calibrate, re-panel, or re-validate the AI Arrange LLM scoring
  instrument. Item 42 is to be honored by **replacing** that scoring with deterministic
  geometry metrics, not by improving the judge.
- **No continuation or resumption of the `ai_arrange_*` calibration program.**
  `conductor/tracks/ai_arrange_repair_20261121/` and
  `conductor/tracks/ai_arrange_improvement_20261103/` are closed / out of scope and read-only for
  this track: no file inside either folder is modified, no commit-D unblock is claimed, no repair
  panel is re-run, and no criterion is re-sealed. Any geometry-metric harness from item 42 lives
  on a new path, not in those folders.
- **No CSS `!important` layering as a fix.** Explicitly ruled out by line 13. Contrast, z-order
  and print-visibility bugs are fixed by scoping, token declaration, or `@layer` buckets (items
  4, 5, 39), not by adding a more specific `!important` rule on top of the existing arms race.
- **No broad framework or rendering-engine rewrite.** Item 38 decomposes `main.js` and unifies
  duplicated helpers behind an enforced line ceiling; it is not a migration off content scripts,
  not a rewrite of the layout model, and not a new state-management framework.
- **No new AI providers, models, or agentic features beyond item 49's user-approved BYOK breadth.**
  Nothing in this track adds hosted/AI-backed arrangement services, server-side inference, or
  autonomous sheet editing.
- **No character-data, social, cloud, collaboration, or account features.** Item 50's shareable
  packs are explicit local export/import files with PII and credential stripping and a dry-run
  preview; no backend, no sharing service, no accounts.
- **No change to the product's print-first contract** — no screen-only feature surface, no
  export formats beyond the existing print/PDF and settings/template/pack JSON paths.
- **No `docs/` edits from this track.** `docs/consultation_agy_neon_xhigh_20261130.md` is the
  committed consultant record; findings and disposition live in this track folder. The consultant's
  words are not rewritten to fit the plan.
- **No pushes to any remote, and no product-code changes in the shell commit.** Local commits only
  for the whole track.

## Risks and dependencies

- **Gate-first ordering is load-bearing.** AC-1/AC-3/AC-10 depend on item 9 and 28 landing before
  later items can be *certified*; landing chrome fixes without the real-DOM harness re-creates the
  "green while broken" failure the consultation documents.
- **2026-DOM dependency.** Items 8, 15, 30 and 43 depend on captured `ddbc`-era DOM fixtures; the
  fixture matrix (item 30) is the enabler for offline gating of the rest.
- **Persistence/payload coupling.** Items 32, 45, 47, 50 all touch layout serialization; backward
  compatibility for saved layouts and bundled templates is a hard constraint, not a cleanup.
- **Overlap with live tracks.** Items 25, 26, 42, 44, 48, 49 touch surfaces owned by
  `ai_arrange_improvement_20261103` and `direct_manipulation_improvement_20261103`. This track may
  read but not write those folders; where an item would edit their artifacts, it files a card in
  `temp/issues/` instead and cross-links.
- **Unsealed criteria risk.** Until `seal` runs, criterion text is editable without guard warning
  (guard reports unsealed tracks by name); seal is scheduled as a phase-0 step.
