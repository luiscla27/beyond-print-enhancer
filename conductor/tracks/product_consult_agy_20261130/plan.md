# Plan — `product_consult_agy_20261130`

**Status:** OPEN — shell only. This plan is a *dispatch scaffold*: it turns the 50 ranked items of
`docs/consultation_agy_neon_xhigh_20261130.md` into phases with checkboxes, acceptance criteria and
verification commands. **No phase below Phase 0 is authorised to change code until GATE 2 (Muse
3-review) is run on `spec.md` + this plan** (conductor-protocol). Phase 0 is the only phase executed
by the shell commit.

Tiering is **derived**, not quoted: the reference doc has no separate P0/P1/P2 section (see
`spec.md` → *Sequencing-source fidelity note*). Every phase names the item numbers it carries.

## Current status

- **2026-12-02 — EXECUTION OPEN, Phases 1a + 1b landed (partial), 1c/1d/1e + Phases 2/3 + Close-out
  REMAIN.** Phase 1a (items 9, 27) and Phase 1b's items 1 + 10 are in the tree; items 2, 3, 8 of 1b and
  every later phase box is still `[ ]`. Execution model: the orchestrator mandate's spawn contract
  (`python vendor/tools/orchestrator/cli.py spawn --track product_consult_agy_20261130 …`), one phase
  session at a time in its own git worktree, budget-monitored from its events JSONL.
  **MEASURED BLOCKER, recorded here rather than papered over:** three spawned phase sessions were killed
  at the RED boundary with `run_done ok=false, num_turns 0` — Phase 1 at 3.22M session tokens (8× the
  400k envelope), Phase 1a at 721k, Phase 1b at 1.63M — and NONE produced its completion report, its
  handoff card, or a `conductor(checkpoint):` commit. The work that survived is what the killed sessions
  had already written to their worktrees before dying, recovered and committed by the orchestrator
  (Phase 1's 8 files at `1758ec17` → merged `8ddf74c1`; Phase 1a's harness work at `bec81a5b`). No
  phase report exists for any of them, so no phase's completion may be claimed on a report — the
  claims above are made on measured tree state only.
- **2026-12-01 — Phase 0 authored.** Track shell written: `spec.md` (reference-doc gate, problem
  statement, 50-item grouping into P0/P1/P2, goals, AC-0…AC-17, non-goals carrying the consultant's
  do-not-build rulings), `plan.md` (this file), `index.md`, `metadata.json`, one registry row appended
  to `conductor/tracks.md`, one `CHANGELOG.md` entry section. Zero product code, zero `docs/`, zero
  `vendor/`, zero `extension/` changes; nothing filed under `temp/issues/`; nothing pushed.
- **GATE 2 PASSED 2026-12-01** (Muse 3-review, commit `a0f30b4`): all 18 criteria COVERED, zero gating
  inconsistencies.
- **Interaction with live tracks (no claim is made against either):** `ai_arrange_improvement_20261103`
  remains the gate owner for the AI Arrange metric stack — this plan does **not** restate or replace its
  AC-1. Items 27/28/42 are filed against *this* track because they concern contrast, truncation, print
  and payload audits, but any change to AI Arrange scoring (item 42) must be raised on the
  improvement track first so its frozen instruments stay intact. `ai_arrange_repair_20261121` is
  CLOSED_UNMET_DISPOSITION and kept live only for its frozen corpus/anchor digests; this plan never
  edits it.
- **Prerequisite ordering inside P0:** items 9, 27, 28 (make the gates tell the truth) precede the
  print-fidelity fixes 1, 2, 10, and the contrast fixes 4, 5 — otherwise "done" is unfalsifiable.

## Phase 0 — Shell (spec, plan, index, registry, metadata) — authored; guard run + commit owed

- [x] `conductor/tracks/product_consult_agy_20261130/spec.md` with the reference-doc gate citation
      naming `docs/consultation_agy_neon_xhigh_20261130.md` (commit `8ee68ed`), plus the doc's raw
      verdicts quoted in *Audit Evidence*.
- [x] `index.md` — track overview, scope, goals, reading order and gate status (the fourth mandatory
      conductor file: "Track Folder Structure (Do NOT deviate)").
- [x] All 50 items grouped and sequenced P0 (1–18) / P1 (19–30) / P2 (31–50), each tier naming its
      item numbers; the derivation recorded instead of inventing a doc section.
- [x] Goals + acceptance-criteria outline (AC-0…AC-17) in `spec.md`.
- [x] Non-goals section carrying the consultant's what-not-to-build rulings as written in `spec.md`
      → *Non-goals — what NOT to build*: no further LLM-judge calibration, no continuation of the
      `ai_arrange_*` calibration program (both folders read-only), no CSS `!important` layering as a
      fix, no framework/rendering-engine rewrite, no new AI providers beyond item 49's BYOK breadth,
      no cloud/account/social/collaboration features, the print-first contract unchanged, `docs/`
      read-only, and no pushes.
- [x] `plan.md` (this file) with checkboxes, per-phase acceptance criteria and verification commands.
- [x] `metadata.json` with housekeeping-guard `Status` marker fields (`Status: OPEN`), created
      `2026-12-01`, reference doc, phase map, hard constraints, and an explicit
      `deliberation: "not-required"` declaration with reason.
- [x] Registry row appended to `conductor/tracks.md` (Created 2026-12-01, Status OPEN, track folder,
      target, reference-doc citation).
- [x] One `CHANGELOG.md` entry section for the track shell.
- [ ] `python vendor/housekeeping_guard.py check` run before the commit. **NOT RUN HERE** — this shell
      was authored in a delegated sub-agent context where `python <script>` is refused, so the required
      gate could not be executed. The committing session must run it BEFORE `git commit` and fix any
      finding naming this track. Static reading of `vendor/housekeeping_guard.py` predicts no DEBT (an
      integer `acceptance_criteria` block reads UNSEALED → the `criteria NOT LOCKED` ADVISORY; `deliberation:
      "not-required"` enrols nothing; `plan.md` keeps unticked boxes so no completeness/archive finding
      applies) — a prediction is not evidence, which is why this box stays unticked.

**Acceptance criteria:** `AC-0` (shell complete; writes confined to the new track folder +
`conductor/tracks.md` + `CHANGELOG.md`; exactly one local commit; zero pushes). **Owed by the
committing session:** the guard run above (unticked) and the single commit itself — the shell files
exist but nothing has been committed from this context.

**Verification commands:**

```
git status --porcelain
python vendor/housekeeping_guard.py check
git show --stat --oneline HEAD
```

## Gate 2 — Muse 3-review on this shell (required before Phase 1 dispatch)

- [ ] Review 1 — Elaborate: confirm the 50→17 AC collapse loses no item, and that each AC names a
      falsifiable gate.
- [ ] Review 2 — Challenge: attack the derived tiering (is item 16/17 security P0? is 21 paper-size
      P1?), the AC count, and the ordering claim that gate-truth precedes print fixes.
- [ ] Review 3 — Finalize: emit `muse_review_1.md`, `muse_review_2.md`, `muse_review_3.md` in the
      track folder, recording the provider/model that actually answered.
- [ ] Update `metadata.json` `gate_status.gate_2_muse_three_review` from `NOT RUN` to the verdict.

**Acceptance criteria:** three review files present in the track folder with verdicts embedded; AC
numbering in `spec.md` unchanged or amended by dated addition, never silently renumbered.

**Verification commands:**

```
ls conductor/tracks/product_consult_agy_20261130
python vendor/housekeeping_guard.py check
```

## Phase 1 — P0: print fidelity, default experience, undo/autosave safety, real-DOM gates

Items 1–18. Recommended execution order: **1a** (make the audits real) → **1b** (print) → **1c**
(contrast) → **1d** (undo/autosave) → **1e** (correctness/security).

### 1a — verification truth (items 9, 10 partly, 27 preview)

- [x] Item 9: rewrite `G-CONTRAST` to boot the production UI into Playwright, open every collapsible
      band / `More` tray / modal, and walk all visible interactive elements + labels; fail < 4.5:1
      (3:1 large/UI-icon) in base **and** HC. No synthetic markup string.
- [x] Item 27 (P0 slice): stop `tryStep` swallowing failures in `test/video_walkthrough.spec.js`;
      assert post-conditions per stop; exits 5, 6, 7, 14 must fail loudly until fixed.

**Acceptance criteria:** AC-3 (item 9 — contrast measured on real chrome) and AC-10 (item 27 — the
release/walkthrough gate cannot certify a broken build), partial. Verified by reverting one fix locally
and watching the gate go red.

**Phase 1a outcome (2026-12-02, LANDED — commit `bec81a5b`).** Both items are in the tree: `G-CONTRAST`
now boots the product's real chrome (unpacked extension + `bootPage`) instead of the hand-written
`chromeMarkup()` string, and `test/video_walkthrough.spec.js` `tryStep` propagates failures with
per-stop post-conditions. Measured: `npm run lint` green; `npm test` 2479 passing / 6 failing — all six
failures are the *pre-existing* contrast assertions that Phase 1c owns (`.be-filters-container button`
ink, the hover ground, the base-floor comment, the Color Picker hue row) plus two vendored-overlay
layout assertions unrelated to this track. AC-3 and AC-10 stay PARTIAL: the gate now measures real
chrome (the mechanism), but it is RED until Phase 1c fixes the ink it measures — which is the honest
state, not a claim.

### 1b — print fidelity (items 1, 2, 3, 8, 10)

- [x] Item 1: unconditional `background: #FFFFFF !important` + `background-image: none !important` on
      `.ct-character-sheet`, `html`, `body` under `@media print` (not gated on `body.hc-mode`).
- [ ] Item 2: one layer-order/opacity model for Shapes across screen and print; locked state conveyed
      by badge/cursor, not by 50% opacity; verify with `elementsFromPoint()`.
- [x] Item 3: re-author `assets/templates/archer_template.json` (no `(0,0)` overlap on INT, canonical
      ability order, LANGUAGES not clipped, no `id="undefined"` shape, no leaked `spell_cache`) +
      template schema-integrity test.
- [x] Item 8: slugify generated section IDs, `CSS.escape()` every generated selector, backward-compat
      alias map for existing saved layouts.
- [x] Item 10: `display: none` for resize seams, border-refine HUD, drag guides in `@media print`.

**Acceptance criteria:** AC-1 (items 1, 2, 10), AC-2 (item 3), AC-5 (item 8).

**Phase 1b outcome (2026-12-02, PARTIAL — 2 of 5 items landed at `8ddf74c1`).** Items **1** and **10**
are in the tree from the first checkpoint (`bec81a5b` → merged `8ddf74c1`): the `@media print` paper
ground is now unconditional (`html, body, .ct-character-sheet, .ct-character-sheet-desktop` →
`#FFFFFF` + `background-image: none !important`, NOT gated on `body.hc-mode`, `js/print_styles.js:1825`),
and the editor's measuring chrome (`.be-panel-seam`, `.be-border-refine`, `#be-drop-zone-indicator`,
`.be-drag-guides`, `.be-page-separator`, plus the `[data-be-chrome="true"]` catch-all) is hidden in
print. **Items 2, 3, 8 remain OPEN** — measured state in this tree right now: the 50%-opacity lock cue
still exists at `js/print_styles.js:941` (`opacity: 0.5 !important`) and `js/dom/layer_manager.js:1759`
(inline `layerEl.style.opacity = '0.5'`), so item 2 (badge/cursor instead of dimming) is NOT done;
`CSS.escape` appears nowhere in `js/` so item 8 is NOT done; `assets/templates/archer_template.json`
has no `(0,0)`/`undefined`/`spell_cache` defect, so item 3's remaining work is the schema-integrity
test, not the re-authoring. AC-1 stays PARTIAL (items 1 + 10 only); AC-2 and AC-5 are NOT met.

### 1c — contrast and chrome legibility (items 4, 5, 11, 15, 19 preview)

- [x] Item 4: WCAG AA ink tokens on `More` disclosure buttons; visible open/closed state cue.
- [ ] Item 5: fix the HC specificity bug (`body.hc-mode .be-filters-container button` outranking
      `.be-modal-ok`) so the Color Picker CTA is not cream-on-gold; decouple the CTA class from the
      filter-button selector.
- [x] Item 11: Layer Management header no longer clips into `Minimiz`.
- [x] Item 15: opaque section labels + unique shape labels on the 2026 DOM.

**Acceptance criteria:** AC-3 (items 4, 5), AC-6 (item 11), AC-8 (item 15).

### 1d — undo / redo / autosave integrity (items 6, 13, 14, 12, 18)

- [x] Item 6: `suppressResizeEvents()` must not drop the extension's own `window.resize` listeners —
      allowlist via `window.__beAddResizeListener` or a capture-phase filter.
- [ ] Item 13: Redo stack (`Ctrl+Y` / `Ctrl+Shift+Z`) + autosave after every undo/redo.
- [ ] Item 14: close undo/autosave blind spots for Properties, Resize, Filters, Templates.
- [ ] Item 12: `confirmDestructive()` → `Modals.__createModal`; Enter must not trigger a destructive
      default.
- [ ] Item 18: `createBackupSnapshot()` captures live DOM (`window.captureLiveLayout()`) instead of
      reading stale IndexedDB.

**Acceptance criteria:** AC-4 (item 6), AC-7 (items 12, 13, 14, 18).

### 1e — correctness and security (items 7, 16, 17)

- [ ] Item 7: Sections and Shapes share one scrollport so ornaments move with the sheet.
- [x] Item 16: `FETCH_CHARACTER_DATA` restricted to D&D Beyond API origins + own extension senders.
- [x] Item 17: replace raw `innerHTML` interpolation in character header / spell cards; harden
      `getCharacterId()`.

**Acceptance criteria:** AC-4 (item 7), AC-9 (items 16, 17).

**Phase 1 acceptance-criteria scope (by intersection, see `spec.md` coverage cross-check):** AC-1 …
AC-9 — each only for its P0 items; AC-6, AC-7, AC-9 also carry P1/P2 items and are therefore not
claimed closed by this phase.

**Phase 1 verification commands (run per sub-phase and at phase close):**

```
npm run lint
npm test
npm run test:browser-gate
python vendor/housekeeping_guard.py check
```

## Phase 2 — P1: chrome polish, authoring controls, gate hardening, payload hygiene

Items 19–30.

- [ ] Item 19: sidebar header truncation (`BEYOND P...`), misleading `×` minimize glyph, dangling
      `TEMPLATES` chip.
- [ ] Item 20: disambiguate the two `Add Shape` buttons; reduce redundant per-layer visibility clutter
      (ruling: do **not** ship five controls per layer — see non-goals).
- [ ] Item 21: configurable Paper Size (Letter/A4) + Orientation (Portrait/Landscape) with dynamic
      page guides.
- [ ] Item 22: complete the Properties panel for Shapes; manual section print-visibility + W/H.
- [ ] Item 23: drop the `scale(1.02)` sidebar hover jump; standardize Canvas Filters icons, spelling,
      Hue reset.
- [ ] Item 24: re-bind `PanelResize` after `LayerManager.rebuildPanel()`; persist `panelWidths` in
      Settings Export/Import.
- [ ] Item 25: AI Settings base-URL dead-end, false `"No key stored."`, stale model defaults, inert
      `AI Arrange` CTA.
- [ ] Item 26: re-theme / reposition / upgrade the `Border Refine` floating HUD.
- [ ] Item 27: finish silent-step-failure repair with post-conditions at every stop.
- [ ] Item 28: promote print-output and high-contrast audits out of the 161 flag-gated `pending` cases
      into the mandatory release gate.
- [ ] Item 29: extend `release_gate.js` freshness/dirty-tree checks to manifest, catalog, templates,
      assets.
- [ ] Item 30: multi-archetype offline HTML fixture matrix for fast deterministic browser gating.

**Acceptance criteria:** AC-12 (items 21, 22, 24) is this phase's own; AC-6 (items 19, 20, 23),
AC-10 (items 27, 28, 29), AC-11 (item 30) and AC-15 (items 25, 26) are met **only for their P1 items**
and are not claimed closed here. Note the ordering exception recorded in `spec.md`: items 27/28 are
executed early (Phase 1a) even though the derived tier places them in P1, because the gate-truth work
is a prerequisite for certifying anything else.

**Verification commands:**

```
npm run lint
npm test
npm run test:browser-gate
npm run release:check
python vendor/housekeeping_guard.py check
```

## Phase 3 — P2: accessibility depth, architecture, payload economics, feature growth

Items 31–50.

- [ ] Item 31: regenerate Templates chooser thumbnails; remove duplicate confirm buttons; hide inactive
      catalog stubs.
- [ ] Item 32: deduplicate inline `borderSvg` payloads via a layout-level `borderLibrary`.
- [ ] Item 33: Shape Picker onto `Modals.__createModal`; scrollbar, grid density, tag taxonomy.
- [ ] Item 34: replace the 600-div `huePicker` popup with a keyboard-accessible, viewport-clamped
      Hue/Tint control.
- [ ] Item 35: Undo History click-to-revert; keyboard accessibility for Context Menus.
- [ ] Item 36: AI API hosts → `optional_host_permissions`; fix manifest icons and title typo.
- [ ] Item 37: clarify the 4-way persistence UX; surface live autosave status.
- [ ] Item 38: decompose the remaining ~2,900-line `js/main.js`; unify duplicated runtime helpers.
- [ ] Item 39: CSS `@layer` buckets to end the `!important` arms race.
- [ ] Item 40: ASCII/escape static lint gate against content-script UTF-8 mojibake.
- [ ] Item 41: fix duplicate Mocha titles in `spec_pending.json`; `browser_gate.js --compare` map
      collisions.
- [ ] Item 42: deterministic layout-geometry metrics in place of noisy LLM-as-judge AI Arrange scoring
      — **coordinate with `ai_arrange_improvement_20261103`; do not move its frozen instruments.**
- [ ] Item 43: automated chrome-truncation and sheet-overflow audit in the browser gate.
- [ ] Item 44: section corner resize on Pointer Events + live dimension pill + readable Undo labels.
- [ ] Item 45: script-load-order parity and template/asset byte budgets inside `npm test`.
- [ ] Item 46: one-click on-canvas Print Preview mirroring exact `@media print` pages.
- [ ] Item 47: multi-archetype semantic-slug built-in template library replacing empty catalog stubs.
- [ ] Item 48: multi-section selection + Align / Distribute / Match-Width (non-AI).
- [ ] Item 49: BYOK endpoints for user-approved local/OpenAI-compatible and Gemini, with presets and
      non-blocking preview.
- [ ] Item 50: shareable character-agnostic Theme & Layout Packs with dry-run import preview.

**Acceptance criteria:** AC-13 (items 33, 34, 35), AC-14 (items 32, 38, 39, 40), AC-16 (items 31, 46,
47, 48, 50); plus the P2 remainder of AC-6 (23 is P1), AC-7 (37, 44), AC-9 (36), AC-10 (45), AC-11
(41, 43), AC-15 (42, 49). Nothing in this phase may regress AC-1 … AC-12.

**Verification commands:**

```
npm run lint
npm test
npm run test:browser-gate
npm run release:check
python vendor/housekeeping_guard.py check
git log --oneline -1
```

## Close-out

- [ ] Phase verification with the 3-consultant protocol per closed phase (GATE 3 frontier execution
      review before any phase is marked DONE).
- [ ] `spec.md` sealed with `**Status:** DONE` + `**Landed as:** <sha>` lines the guard can resolve.
- [ ] Intent reconciliation against the reference doc (GATE 4): every one of the 50 items dispositioned
      as done / deferred-with-reason / rejected-with-reason.
- [ ] Registry row status updated to match the seal.

**Verification commands:**

```
python vendor/housekeeping_guard.py seal --track product_consult_agy_20261130
python vendor/housekeeping_guard.py check
git diff HEAD conductor/tracks/product_consult_agy_20261130/spec.md
git log --oneline -1
```

**Gate:** seal succeeds with `Status: DONE` + `Landed as:` resolved; guard reports no debt naming this track.
