# spec — M-24: rotate + keyboard-nudge (BEYOND-24)

## 1. Purpose

This Manager owns end-to-end delivery of BEYOND-24 in its own git worktree off `master_nov04`.
It is an external Reasonix Manager (not an in-context subagent). It spawns external Builder agents
per work unit, monitors their token budgets, and reports progress to the Orchestrator via
`fleet_progress.jsonl`.

**The card.** `BEYOND-24 | rotate + keyboard-nudge round trips unwitnessed | Minor`
(`conductor/archive/e2e_goalgrounded_recert_20261101/final_report.md`), filed as
`State=Triage, Kind=Defect, Type=Task`. Its own closure rule:

> Each issue's acceptance criteria are verification-gated: the class must be re-produced by this
> project's own e2e verification (the judge record is filing evidence, not closure evidence) plus
> attached closure artifacts.

## 2. Worktree

- Worktree: `C:/luiscla27/projects/dndbeyond-printenhance-beyond24`
  (`metadata.json`'s `../dndbeyond-printenhance-24` is a stale Phase-1 path from
  `temp/create_manager_stubs.py`; the fleet prompt — and every other Manager track — names the
  `…-beyond24` worktree, which is the absolute one this session runs in.)
- Base ref: `master_nov04`
- Local commits ONLY — never push to any remote

## 3. Builder Granularity

Per-AC Builder units, with Manager-authorized splits for oversized ACs (orchestrator deliberation B).
The `deliberation/` directory records the witness-SHAPE deliberation this track needed on top of that
inheritance, including the real three-seat OSD council round (`deliberation/council_round_01.md`).

## 4. Token Budget Protocol

- Lane: `fleet-manager` (`vendor/lanes.yaml` → soft 150,000 / hard 240,000; YELLOW at 120,000)
- YELLOW: >= 80% of lane soft limit -> interrupt Builders, generate handoff MD from `fleet_progress.jsonl`
- RED: >= 100% of lane hard limit -> immediate interrupt, handoff marked `RED-INTERRUPT`
- Poll Builders every 3 turns

## 5. Handoff Format

Markdown at `prompts/handoff_M-24_<timestamp>.md`:
- Work Completed (measured, command+count)
- Failing Acceptance Criteria (verbatim)
- Next Steps (executable)
- Token State (used/soft/hard/remaining, GREEN|YELLOW|RED)
- Environment (worktree, git status, lane, base commit)

## 6. Acceptance Criteria

The Manager criteria [AC-1] … [AC-7] are the ones sealed into `metadata.json` at creation. The
PRODUCT criteria this card is closed on are derived from the card itself, and each names its own
verification vehicle:

- **[BR-1] rotate round trip witnessed.** A REAL pointer rotate gesture on a shape, with no test-side
  save call, survives a REAL `page.reload()`: `dataset.rotation` AND the container's `transform` come
  back. Vehicle: `npx mocha test/browser_e2e/rotate_roundtrip.spec.js` → passing count.
- **[BR-2] keyboard-nudge round trip witnessed.** REAL `ArrowRight`/`ArrowDown` (1 px) and
  `Shift+ArrowRight` (16 px) presses on a section selected through the product's own UI, with no
  test-side save call, survive a REAL `page.reload()` at the exact same px. Vehicle:
  `npx mocha test/browser_e2e/keyboard_nudge_roundtrip.spec.js` → passing count.
- **[BR-3] the witness can FAIL for this card's defect.** The rotate witness runs RED against the
  pre-fix tree, with the missing persist trigger named in the failure text, and GREEN after the fix;
  the nudge witness is GREEN on both (proving the pair distinguishes the two features and that the
  RED is the product's, not the harness's). Vehicle: the two runs, recorded in `verification.md`.
- **[BR-4] no false GREEN.** Neither witness calls a save seam (`persistLayoutNow`,
  `saveBrowserProbe`, `handleSaveBrowser`, `scanLayout`). Vehicle:
  `grep -c "persistLayoutNow\|saveBrowserProbe\|handleSaveBrowser\|scanLayout("` on the two spec
  files → 2 each, i.e. ONE header sentence naming them as forbidden and nothing else; the call form
  `contentCall(ctx, "persistLayoutNow")` appears **0** times.
- **[BR-5] guard suite green + deliberate inventory.** `npm run lint`, the mocha unit suite, and the
  browser suite collection stay green; `test/browser_e2e/spec_inventory.json` is regenerated
  DELIBERATELY (with the reason in the commit) because two spec files were added. No `npm run` alias
  is added (`test/unit/e2e_plumbing_guard.test.js` pins that roster).

Every AC is verified by a command + a count, never an inference from reading code.
