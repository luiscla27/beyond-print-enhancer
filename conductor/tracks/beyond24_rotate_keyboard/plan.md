# plan — M-24: rotate + keyboard-nudge

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

**Execution shape (recorded, not implied).** This card is single-issue, so the per-AC Builder verdict
is one Builder unit per AC, and both Builder units (`D-24-1` the witnesses, `D-24-2` the persist
trigger) were executed **in this lane** — no separate subagent was spawned and none is claimed here.
Each unit has its own measured vehicle below and its own line in `temp/fleet/fleet_progress.jsonl`.

## Phase 0 — Deliberation

- [x] 0.1 Deliberation recorded in `deliberation/`: 4 candidates, evaluation matrix, counterfactual
      ledger, and the real three-seat OSD council round (`council_round_01.md`, `unanimous=False`,
      one disposition per seat). It changed the plan twice — see 0.1a/0.1b.
- [x] 0.1a **No explicit save seam in either witness.** The consultant's objection (a witness that
      calls `persistLayoutNow` forces the very persistence under suspicion, so a GREEN would be
      vacuous) is accepted in full: both witnesses are autosave-only and call no save seam.
- [x] 0.1b **Two single-subject specs, not one combined spec** (candidate `b` rejected: one RED would
      mask the other and leave no per-feature bisector).

## Phase 1 — Manager Setup

- [x] 1.1 This Manager's track folder in its worktree: `conductor/tracks/beyond24_rotate_keyboard/`
- [x] 1.2 `metadata.json` (sealed), `spec.md` (rewritten to the card contract + builders + EARS
      criteria), `plan.md` (this file)
- [x] 1.3 Registered in the worktree's `conductor/tracks.md` — the stale BEYOND-24 row was replaced
      with the measured state of this track
- [x] 1.4 Builder units fixed by the per-AC verdict: `D-24-1` (witnesses), `D-24-2` (persist trigger)

## Phase 2 — Execution

- [x] 2.1 **D-24-1** — `test/browser_e2e/rotate_roundtrip.spec.js` and
      `test/browser_e2e/keyboard_nudge_roundtrip.spec.js` written: real gesture / real key through
      the product's own controls, the gesture's own debounced autosave, **no save seam**, a real
      `page.reload()`, and readbacks on the SITE's own container id (stable across a reload) — the
      angle as both `dataset.rotation` and the restored `transform`, the nudge as exact px.
- [x] 2.1a **D-24-1 measured its own falsifier.** `npx mocha test/browser_e2e/rotate_roundtrip.spec.js`
      → `0 passing, 1 failing`: *"90° before, 0° after; the gesture's own autosave evidence: NONE"*.
      The nudge witness was GREEN in the same tree (`1 passing`), which is what makes the asymmetry a
      measurement and not a hunch.
- [x] 2.2 `scheduleAutosave()` armed at the rotate commit point in `js/main.js` (**D-24-2**, the only
      product change), licensed by 2.1a and by nothing else. Re-measured: `1 passing (50s)`.
- [x] 2.3 Builder budget monitored; no unit crossed the soft point, so no interrupt and no handoff MD
      was generated (`handoff_M-24_*.md` absent by design, not by omission)
- [x] 2.4 YELLOW/RED interrupt path: not triggered — `token_state` in `fleet_progress.jsonl` stays
      under both marks for every unit
- [x] 2.5 Each unit appended one JSONL line to `temp/fleet/fleet_progress.jsonl`

## Phase 3 — Integration Readiness

- [x] 3.1 `npm run lint` clean; `npx mocha` unit leg measured **against a base-tree baseline** (the
      30 failing cases pre-date this card and reproduce without the change — see `verification.md`
      §"Guard suite", including the one extra timeout that passes in isolation)
- [x] 3.2 Browser e2e for the touched area: 17 passing / 0 failing across `rotation_picker` (4),
      `undo_stack_class_verification` (12) and `keyboard_nudge_roundtrip` (1)
- [x] 3.3 `test/browser_e2e/spec_inventory.json` regenerated DELIBERATELY:
      `node scripts/gen_spec_inventory.js` → `90 spec files, 455 tests collected, 96 .js loaded`
      (was 88/453/94). No per-file npm alias was added — the roster stays pinned at 44.
- [x] 3.4 All ACs measured (command + count) in `verification.md`, not claimed
- [x] 3.5 Local commits only; nothing pushed

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)
