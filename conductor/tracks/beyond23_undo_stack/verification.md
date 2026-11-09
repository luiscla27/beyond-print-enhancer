# verification — M-23 / beyond23_undo_stack (BEYOND-23: undo stack depth/history)

Every row below is a **command + a count**. Nothing here is inferred from reading source. Where a
number is a *reading* rather than a count (a badge's text, a computed geometry), the command that
printed it is named and the raw value is quoted from the probe artifact.

Worktree: `C:/luiscla27/projects/dndbeyond-printenhance-beyond23` · base ref `master_nov04`
Base commit at the time of these runs: `a47f87a` · local commits only (no push).

---

## 0. The issue, verbatim (source: `temp/issue_filings/BEYOND-23.json`, msf_key `BEYOND-CERT-UNDO-HISTORY-UUX-20261101-GOALGROUNDED-RECERT`)

Three judged defect classes, all three addressed and all three measured here:

| # | Verbatim finding | Disposition |
|---|---|---|
| D1 | "The undo stack is zero-deep after reload: NOT-VISIBLE — no undo depth or post-reload undo interaction is shown." | depth badge + a history surface that STATES the session scope at depth 0 and after a reload |
| D2 | "Some long undo labels are clipped, for example shape names ending in ellipses." | history rows carry the unclamped label; every row / toast message keeps its full text in `title` |
| D3 | "Multiple undo/redo toasts can stack vertically and overlap the top of the sheet." | one toast per ACTION CLASS, with a `×N` counter, inside a 2500 ms burst window |

Suggested-fix list from the card: "undo-depth affordance (count or history dropdown), full-name
tooltips, toast collapse" — all three are here, in that order.

---

## 1. Product ACs and their measurements

### P-AC-1 — undo DEPTH is visible in the panel (D1, first half)

| What | Command | Result |
|---|---|---|
| unit: badge text == stack depth, badge is a sibling of the label span, count also in `aria-label`/`title`, badge removed (not zeroed) when the stack drains | `npx mocha test/unit/be23_undo_history.test.js` | **9 passing** |
| e2e: badge `2` vs the isolated-world seam `undoDepth()` `2` — two independent readings agree | `BEYOND23_SHOTS=1 npx mocha test/browser_e2e/beyond23_undo_history.spec.js` | **1 passing (61 s)**, probe `afterMutations.badge = "2"`, `afterMutations.seamDepth = 2` |

Probe readings (`vendor/docs/beyond23-undo-history/shots/beyond23-probe.json`):

- depth 0 → `badge: null`, `disabled: true`, `undoTitle: "Nothing to undo yet"` (byte-identical to
  the pre-change idle state);
- depth 2 → `badge: "2"`, `undoAria: "Undo: Toggle \"Spells\" - Ctrl+Z / Cmd+Z - 2 steps available
  (this session only - see Restore backup for older ones)"` — so the count is in the accessible
  name, not only in the pixels;
- after a pop → `badge: "1"`; after the stack drains → `badge: null` again.

### P-AC-2 — the post-reload state is LEGIBLE, not merely empty (D1, second half)

| What | Command | Result |
|---|---|---|
| unit: depth 0 renders the scope sentence, no fabricated rows; a real pop notifies the panel (badge cannot go stale) | `npx mocha test/unit/be23_undo_history.test.js` | **9 passing** |
| e2e: `page.reload()` + `reinject()` → depth 0, no stale badge, and the surface says why | `BEYOND23_SHOTS=1 npx mocha test/browser_e2e/beyond23_undo_history.spec.js` | **1 passing**, probe `afterReload.seamDepth = 0`, `reloadHistory.status` = "Nothing to undo yet — undo history starts fresh each time the page loads. Your older states are kept as whole-layout backups, under Restore backup." |

Deliberate non-fix, recorded: **the stack is NOT persisted across a reload.** Candidate C was
rejected (see `deliberation/candidate_c_persisted_stack.md`); the session scope is the product's own
contract (`js/persistence.js` — "SESSION-scoped: reload and it is gone"). The finding was that the
zero depth was *invisible*, and it is now stated in two places (the row's tooltip and the surface).

### P-AC-3 — long labels are readable somewhere UNCLAMPED (D2)

| What | Command | Result |
|---|---|---|
| unit: a 66-char label renders in full in the surface (asserted longer than the 24-char clamp) and its `title` equals its text; the toast message carries the full string in `title` (it is CSS-ellipsized) | `npx mocha test/unit/be23_undo_history.test.js test/unit/be23_toast_coalesce.test.js` | **17 passing** (9 + 8) |
| e2e: every row's `title` == its `text`, no row ends in an ellipsis, and the surviving toast's `title` == its `msg` | `BEYOND23_SHOTS=1 npx mocha test/browser_e2e/beyond23_undo_history.spec.js` | **1 passing**, probe `list.rows[*].title == list.rows[*].text` for both rows |

Honest scope note: the e2e drove real operations (`Toggle "Spells"`, `Toggle "Actions"`), whose labels
fit the panel's 205 px / 24-char budget, so the *clamped* case is not in the frames. The long-label
case is measured in the unit suite at 66 characters, where the clamp is provably exceeded
(`assert.ok(first.textContent.length > 24)`), and the e2e asserts the invariant that makes it hold in
the pixels (row `title` == row text, no trailing `…`).

### P-AC-4 — undo/redo toasts collapse instead of stacking (D3)

| What | Command | Result |
|---|---|---|
| unit: 3-class burst → 1 node with `×3`; different classes never merge; an error is never coalesced; a burst older than 2500 ms starts a new toast; the pill restarts its own dwell; **unclassed callers still stack (behaviour unchanged)** | `npx mocha test/unit/be23_toast_coalesce.test.js` | **8 passing** |
| e2e: a real burst of 2 undos leaves `document.querySelectorAll('.be-feedback[data-be-toast-class="undo"]').length === 1` with `count: "×2"` and one lane row at `top: 36` | `BEYOND23_SHOTS=1 npx mocha test/browser_e2e/beyond23_undo_history.spec.js` | **1 passing**, probe `toasts` = 1 entry |

The coalescing key is the caller's explicit `toastClass`, never the message text, so two DIFFERENT
operations can never merge and the ~60 existing `showFeedback(msg, type)` call sites are untouched
(asserted by the first case in the suite).

### P-AC-5 — no regression: the guard suite in this worktree

| Guard | Command | Result |
|---|---|---|
| lint (eslint + border-SVG injection + scripts hygiene) | `npm run lint` | **exit 0** — "37 check(s) passed, 0 violation(s)", "SCRIPTS HYGIENE OK", 61 scripts / 70 rows |
| low-risk smoke | `node scripts/smoke_low_risk.js` | **11/11 passed** (64 s) |
| unit + integration + manifest | `npx mocha --recursive test/unit test/e2e test/manifest.test.js --timeout 20000` | **2253 passing, 7 pending, 30 failing** |
| the two new BEYOND-23 unit suites | `npx mocha test/unit/be23_undo_history.test.js test/unit/be23_toast_coalesce.test.js` | **17 passing** |
| the BEYOND-23 closure probe | `BEYOND23_SHOTS=1 npx mocha test/browser_e2e/beyond23_undo_history.spec.js --timeout 900000` | **1 passing (61 s)**, 4 frames + probe JSON written |
| the adjacent browser spec that reads the same affordance (its undo arm asserts `made.title === made.aria`, which this change extends with the step count) | `npx mocha test/browser_e2e/content_extraction.spec.js --timeout 900000` | **4 passing (2 m)** |

### The 30 failures are BASELINE, measured, not assumed

The same test files were run with the six changed files reverted to `HEAD`
(`git checkout HEAD -- js/undo.js js/modals.js js/ui_theme.js js/controls.js js/persistence.js
test/unit/dead_exports.test.js`, run, then restored byte-identically — md5 checked):

```
npx mocha test/unit/{border_assets,border_styles,sidebar_styles,vendored_overlay,print_z_persistence,
  byok_border_criteria_metrics,ui_ornament,module_split_guard,layer_focus,feedback_lifecycle,
  activation_overlay_contract}.test.js test/e2e/extraction.test.js --timeout 20000 --reporter dot
→ 62 passing, 31 failing     (with the product files at HEAD)
```

So `30 failing` with the change is the same set minus the one case that is order-dependent
(`test/e2e/extraction.test.js`, a 10 s timeout that passes in the full run). The failure classes, with
their causes, are environmental and pre-existing:

- `vendored_overlay` (7) — `governance.yaml` and `modelstack.lock` are **gitignored** (`.gitignore:161`,
  `.gitignore:250`); they exist only in the parent checkout, so this guard cannot pass in any worktree.
- `border_assets` (12), `border_styles` (4), `sidebar_styles` (3) — "Style tag should be created" in
  jsdom; identical at HEAD.
- `byok_border_criteria_metrics` (2) — needs `temp/visual_logs/byok_svg_borders_20260927/gallery-round27/judged-meta.json`.
- `feedback_lifecycle` (1), `activation_overlay_contract` (1), `ui_ornament` (1), `print_z_persistence` (2) — identical at HEAD.
  The `feedback_lifecycle` case is `AC-2 … fires exactly once per boot`, which counts
  `announceBootRestore(` call sites in `js/main.js`: that file contains **0** matches and was last
  touched by `d99d16e` ("Huge Revamp (#43)") — a file this track never modified, so the case was
  already red before it started.

**One regression WAS found and fixed by this track**, and this is why the baseline comparison was run:
`test/unit/module_split_guard.test.js` pins the frozen `window.*` seam set, and the two new seams
(`undoHistory`, `showUndoHistory`) tripped it (`+ showUndoHistory` in the diff). The pin was extended
with the rationale and the title's count corrected 40 → 42 — it now passes (part of the 17 above).

---

## 2. Deliberation (OSD, Phase 0)

`deliberation/candidates.md` (6 candidates, A–F), `candidate_{a..e}_*.md`, `evaluation_matrix.md`,
`counterfactual_ledger.md`. Adopted: **B** (history surface) with **A folded in** (the count-only chip
became the row badge), **D** (toast collapse per action class) and **E** (full-name tooltips).
**C** (persisted stack) rejected — it contradicts the product's session-scope contract and would put
stale layout records behind `applyUndo` after a reload.

---

## 3. Artifacts

- Frames + probe: `vendor/docs/beyond23-undo-history/shots/` — `40-history-depth0.png`,
  `41-history-list.png`, `42-toast-collapsed.png`, `43-after-reload.png`, `beyond23-probe.json`
  (provenance: commit, viewport 1440×900, capture time — written by the spec, not by hand).
- Code: `js/undo.js` (`undoHistory`, `showUndoHistory`, pop/clear notifications),
  `js/controls.js` (`.be-ctl-count` badge, `be-btn-undo-history` row, depth-aware tooltips),
  `js/modals.js` (`FEEDBACK_COALESCE_MS`, `toastClass` coalescing, `.be-feedback-count`, message
  `title`), `js/ui_theme.js` (badge/count rules + HC overrides), `js/persistence.js` (two seams
  mirrored onto `window.Persistence`).
- Tests: `test/unit/be23_undo_history.test.js` (9), `test/unit/be23_toast_coalesce.test.js` (8),
  `test/browser_e2e/beyond23_undo_history.spec.js` (1 case, 4 frames).
