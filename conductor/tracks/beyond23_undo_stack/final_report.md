# final_report — M-23 / beyond23_undo_stack (BEYOND-23: undo stack depth/history)

**Status: DELIVERED to integration-ready state in this worktree.** Local commits only — nothing was
pushed to any remote (repository rule: agents never push).

- Worktree: `C:/luiscla27/projects/dndbeyond-printenhance-beyond23`
- Base ref: `master_nov04` · base commit at delivery: `a47f87a`
- Issue: BEYOND-23 (`temp/issue_filings/BEYOND-23.json`, msf_key
  `BEYOND-CERT-UNDO-HISTORY-UUX-20261101-GOALGROUNDED-RECERT`, State `Triage` at the time of writing)
- Evidence: `verification.md` (command + count per criterion), `deliberation/` (OSD Phase 0),
  `vendor/docs/beyond23-undo-history/shots/` (4 frames + probe JSON)

---

## 1. What was wrong (verbatim judge findings, all three)

1. "The undo stack is zero-deep after reload: NOT-VISIBLE — no undo depth or post-reload undo
   interaction is shown."
2. "Some long undo labels are clipped, for example shape names ending in ellipses."
3. "Multiple undo/redo toasts can stack vertically and overlap the top of the sheet."

Card's suggested fixes: "undo-depth affordance (count or history dropdown), full-name tooltips,
toast collapse" — all three shipped, and nothing else was invented.

## 2. What was built

| Defect | Change | Where |
|---|---|---|
| 1 (depth invisible) | The Undo row renders a **depth badge** (`.be-ctl-count`), removed — not zeroed — when the stack drains; the count is also in the accessible name/tooltip. A new **Undo History** row (`#be-btn-undo-history`) opens a surface listing every step, newest first, with the `next` marker and per-row times. | `js/controls.js`, `js/undo.js` (`undoHistory`, `showUndoHistory`) |
| 1 (post-reload) | A reload empties the session stack **by contract**, so the fix is legibility, not persistence: at depth 0 both the row's tooltip and the surface say the history "starts fresh each time the page loads" and point at `Restore backup` for older whole-layout states. | `js/controls.js`, `js/undo.js` |
| 2 (clipped labels) | The panel control keeps its measured 24-char clamp, but the surface lists the **unclamped** label and every row keeps its full text in `title`; the toast's CSS-ellipsized message span now carries the full string in `title` too. | `js/undo.js`, `js/modals.js` |
| 3 (stacked toasts) | `showFeedback(msg, type, { toastClass })` **coalesces a same-class burst** inside `FEEDBACK_COALESCE_MS` (2500 ms) into ONE pill with a `×N` counter and a refreshed dwell; different classes never merge, an error is never folded in, and un-classed callers behave exactly as before (~60 call sites untouched). | `js/modals.js`, `js/undo.js` (`toastClass: "undo"`) |
| — | New CSS rides existing tokens (`taupe`, `hairGold`, `seamDeep`, `groundWell`); HC mode routes both new inks to `--be-hc-taupe` / `--be-hc-gold-shadow`. | `js/ui_theme.js` |
| — | `undoHistory` / `showUndoHistory` mirrored on `window.Persistence`. | `js/persistence.js` |

Design constraints honoured, not just described:

- `undoHistory()` returns a **projection** (`{label, class, at}`), never the records — a caller that
  could see `before` layouts could apply a stale record behind `applyUndo`'s back.
- `clearUndoStack()` and `applyUndo()` now announce the change, so the badge cannot go stale.
- Coalescing keys on the caller's explicit action class, never on message text.
- The session scope of the stack was **not** changed (candidate C was rejected in deliberation).

## 3. Measurements (full detail in `verification.md`)

| Command | Result |
|---|---|
| `npx mocha test/unit/be23_undo_history.test.js` | **9 passing** |
| `npx mocha test/unit/be23_toast_coalesce.test.js` | **8 passing** |
| `BEYOND23_SHOTS=1 npx mocha test/browser_e2e/beyond23_undo_history.spec.js --timeout 900000` | **1 passing (61 s)** — 4 frames + probe JSON |
| `npx mocha test/browser_e2e/content_extraction.spec.js --timeout 900000` | **4 passing (2 m)** — the adjacent spec that reads the same affordance |
| `npm run lint` | **exit 0** — 37 checks / 0 violations; SCRIPTS HYGIENE OK |
| `node scripts/smoke_low_risk.js` | **11/11 passed** |
| `npx mocha --recursive test/unit test/e2e test/manifest.test.js --timeout 20000` | **2253 passing, 7 pending, 30 failing — all 30 proven baseline** (§4) |

Live probe readings (written by the spec, not by hand):
`afterMutations.badge = "2"` vs `seamDepth = 2` (two independent readings);
`toasts = 1` node with `data-be-toast-class="undo"`, `count = "×2"`, lane `top = 36`;
`afterReload.seamDepth = 0` with no stale badge and the scope sentence on screen.

## 4. The 30 red unit/integration cases are baseline — measured, not assumed

The same files were run with the six changed files reverted to `HEAD`: **62 passing / 31 failing**.
The change therefore introduces **no new red**, and the one regression it *did* introduce was found
and fixed inside this track:

> `test/unit/module_split_guard.test.js` pins the frozen `window.*` seam set; the two new seams
> (`undoHistory`, `showUndoHistory`) tripped it. The pin is extended with the rationale and the
> title's count corrected 40 → 42 — it passes.

Baseline failure causes: `governance.yaml` / `modelstack.lock` are gitignored (so `vendored_overlay`
cannot pass in any worktree), jsdom "Style tag should be created" cases in `border_*/sidebar_styles`,
a missing `temp/visual_logs/.../judged-meta.json` fixture for the D4 criteria gate, plus four
pre-existing cases in `feedback_lifecycle` / `activation_overlay_contract` / `ui_ornament` /
`print_z_persistence`. None of them touch the undo / feedback / panel modules.

## 5. Honest gaps (carried forward, not hidden)

1. **Long-label clamping is proven in the unit suite, not in the e2e frames.** The e2e drove real
   operations (`Toggle "Spells"`, `Toggle "Actions"`) whose labels fit the 205 px / 24-char budget.
   The 66-char case is asserted in `test/unit/be23_undo_history.test.js` (row text `> 24`, row
   `title` == row text) and the e2e asserts the invariant that keeps it true in pixels.
2. **No separate Builder processes.** The orchestrator's per-AC Builder verdict was executed by this
   Manager session (no external Builder harness was reachable). `plan.md` 1.4 records this instead of
   ticking the box silently; the JSONL log contract is honoured per product AC.
3. **`fleet_progress.jsonl` token numbers are a floor**: `used = bytes/4` of
   `temp/fleet/manager_M-23.err`, labelled as such in every line. The lane stayed GREEN (soft
   150 000 / hard 240 000), so no YELLOW handoff and no RED interrupt were produced — none is
   fabricated.
4. **Two documentation paths were stale and are now corrected**: this track's worktree path was
   `../dndbeyond-printenhance-23` (never existed) in `metadata.json` / `spec.md`; `conductor/tracks.md`
   now carries the delivered status.

## 6. Integration notes for the Orchestrator

- Files to land (collision order is the Orchestrator's): `js/undo.js`, `js/modals.js`,
  `js/controls.js`, `js/ui_theme.js`, `js/persistence.js`, plus tests
  `test/unit/be23_undo_history.test.js`, `test/unit/be23_toast_coalesce.test.js`,
  `test/browser_e2e/beyond23_undo_history.spec.js` and the two pins
  (`test/unit/module_split_guard.test.js`, `test/unit/dead_exports.test.js`).
- `js/controls.js`, `js/ui_theme.js` and `js/modals.js` are the shared files most likely to collide
  with other BEYOND tracks; the additions are append-only blocks with their own selectors
  (`.be-ctl-count`, `.be-feedback-count`, `#be-btn-undo-history`, `data-be-toast-class`).
- The new browser spec boots the real sheet and needs network; artifacts are written only under
  `BEYOND23_SHOTS=1`, so a plain `npm run test:e2e` writes nothing.
- YouTrack filing (State `Triage` → resolved with this evidence) is the Orchestrator's Phase 6 step;
  the card's three findings are answered one-by-one in `verification.md` §0.
