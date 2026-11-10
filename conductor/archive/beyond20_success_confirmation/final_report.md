# final report — BEYOND-20 (M-20): success confirmation after Save

Worktree `C:/luiscla27/projects/dndbeyond-printenhance-beyond20` · lane `fleet-manager` ·
base `a47f87a` · HEAD `729c99f` (+ this docs commit) · **local commits only, nothing pushed**.

## 1. What the lane was asked to close

The sealed judge's class, re-derived from
`conductor/archive/e2e_goalgrounded_recert_20261101/execution/minimax_control/
feature_07_persistence.json` (v3 CONTROL arm, video 1) — quoted, not paraphrased:

- *"No visible success feedback follows a Save action in the settings dialog."*
- *"No error state is shown for a failed save or store write."*
- *"No visible download progress or download-success confirmation appears."*

The same verdict recorded the browser-save toast as **visible** (`"Saved to browser"`), so its
`info` kind stays exactly as pinned by `ui_ux_audit_visual_capture.spec.js:211-221`. The
*progress* half of the third sentence is BEYOND-19's class and is not claimed here.

## 2. Why the old dialog failed a visual judge while carrying the right words

`js/ai_settings.js` already wrote `"Saved."` into a `role="status"` region. That is why the
finding survived every "is a message present?" test: the node is `.be-modal-hint be-ai-status`
— taupe, 13px, i.e. **typographically identical to the dialog's static promises**. A
confirmation that renders as help text is not a confirmation. So the fix is STATE, not
wording, and the two other lanes of the surface were closed with it:

- **U1 (settings dialog).** `setStatus()` is now the single writer for that line. It stamps
  `data-be-save-state=success|error|idle`, adds `be-ai-status-{success,error}`, and flips
  `role`/`aria-live` the way `js/modals.js:619-620` does for toasts (success →
  `status`/`polite`, failure → `alert`/`assertive`). Two theme rules in `js/ui_theme.js`
  mirror the existing `.be-modal-message-error` recipe with the theme's own success ink
  (`goldHi`, the token the success toast tick uses) and the HC reading gets its twin
  (`--be-hc-gold`) because hc-mode is a second reading of the same role families, never a
  subset. **The toast lane was rejected on geometry, not taste:** `.be-feedback` sits at
  `z-index: 800` while `.be-modal-overlay` sits at `100000` (`js/print_styles.js:1596`), so a
  toast raised inside an open modal is painted behind a 70%-black blurred overlay.
- Copy names the outcome: `Saved — openai / gpt-4o-mini. Key stored in this browser only.` /
  `… No key stored.` A failure of any kind (rejected key write, rejected settings write,
  no-provider rejection) drops to `Not saved — see the message above.` plus the error state,
  so no stale `Saved` can survive a failure; Remove-key clears it; the handler's own post-save
  re-render leaves a standing confirmation standing (only an EMPTY line resets to idle).
- **U2 (download).** `js/persistence.js` names the artifact it hands the browser: the same
  filename it assigns to `a.download`, plus the payload size. `started` stays the verb —
  `a.click()` starts a download and does not prove the browser wrote it.

Deliberation is sealed before the code: `deliberation/candidates.md`,
`candidate_a_state_tokened_confirmation.md`, `candidate_b_c_inadmissible.md`,
`evaluation_matrix.md` (T1 STATE / T2 OUTCOME / T3 NO STALE STATE / T4 DURABILITY),
`counterfactual_ledger.md` (recall conditions C1–C6), `delegation_disposition.md`,
`meta.json` — commit `4375773`.

## 3. Evidence (commands and counts; the full ledger is `verification.md`)

| what | command | result |
|------|---------|--------|
| U1 cases | `npx mocha test/unit/beyond20_save_confirmation.test.js` | **8 passing** |
| U1 RED | same, pre-fix code (`git stash` of the two js files) | **0 passing / 8 failing** |
| U1 + dialog suite | `npx mocha test/unit/byok_ai_settings.test.js test/unit/beyond20_save_confirmation.test.js` | **63 passing** |
| U2 cases | `npx mocha test/unit/persistence.test.js` | **32 passing** |
| U2 RED | same, pre-fix `js/persistence.js` | **31 passing / 1 failing** |
| visual, real extension | `npx mocha test/browser_e2e/beyond20_save_confirmation_visual.spec.js` | **1 passing (34s)** |
| visual + frame | `BEYOND20_SHOTS=1 …` | **1 passing + `13-ai-settings-saved.png`** |
| browser dialog | `npx mocha test/browser_e2e/byok_settings_storage.spec.js` | **11 passing** |
| lint | `npm run lint` | **PASS** (37 injection checks + scripts hygiene) |
| unit corpus | `npm test` | 2245 passing / 7 pending / **30 failing** (see §5) |
| control for those 30 | the 11 files owning all of them, at HEAD with this track stashed | **60 passing / 30 failing — identical** |

The visual gate's own measurement line, printed by the spec from the MAIN world:

```
[beyond20] terminal state=success
text="Saved — openai / gpt-4o-mini. Key stored in this browser only."
color=rgb(233, 214, 164)   border-left=3px same ink   weight=600
role=status   aria-live=polite
```

with the dialog's static hint text carried as the CONTROL in the same pass — the
confirmation's ink is not the hint taupe, which is precisely what the verdict described.

## 4. Acceptance criteria, honestly

| AC | state | evidence |
|----|-------|----------|
| AC-1 track folder + deliberation | **met** | 7 deliberation docs + `spec.md` §6.1 + `plan.md` + `verification.md`; `4375773` |
| AC-2 registered in `conductor/tracks.md` | **met** | row `beyond20_success_confirmation` present at `:67`; `git diff conductor/tracks.md` = no net diff (the beyond12 row a previous M-20 session had overwritten was restored, not "fixed forward") |
| AC-3 Builders per per-AC unit + `fleet_progress.jsonl` | **deviated** | Builders were spawned (2 external `reasonix run` sessions against `prompts/builder_B-20-A.md` / `B-20-B.md`) and both were stopped by the **workspace write lease** — verbatim: *"Another session is writing to this workspace; this session will continue automatically when it is safe." (code `workspace_lease`)*. Measured: `traj2_B-20-A.jsonl` stalled at 1186 events, `traj2_B-20-B.jsonl` at 30, zero product edits. Killed after ~8 min; the units were executed in-session by M-20 **against the same briefs**. `temp/fleet/fleet_progress.jsonl` carries one line per unit |
| AC-4 budget monitoring + interrupt/handoff | **met (self-applied)** | Builders polled every turn while alive; interrupt path exercised (`kill_shell` on `bash-3`/`bash-4`, trajectories confirmed stopped); this lane crossed its own soft budget and produced `prompts/handoff_M-20_20261108T113500.md` = the first live YELLOW handoff |
| AC-5 guard suite green | **not green, not regressed** | `npm run lint` PASS; `npm test` 2245/7/**30 failing**, and the 30 are identical with this track's changes stashed (control row) — pre-existing worktree debt (border-class CSS assertions, `modelstack.lock` ENOENT in the vendored overlay, an extraction timeout). Zero regressions attributable to BEYOND-20 |
| AC-6 all BEYOND ACs measured | **met** | §3 + `verification.md`; P-AC-1..4 (U1), P-AC-2/5 (U2), P-AC-6 (visual) all carry command + count, and the RED rows are the control that the cases are not vacuous |
| AC-7 local commits only | **met** | `729c99f`, `f270361`, `4375773`, plus the docs commit closing this report. `git log` shows them on the worktree's detached HEAD; **no `git push` was run** |

## 5. Open items the Orchestrator owns

1. **The 30 pre-existing failures.** Not BEYOND-20's, and the control run proves it. They must
   be owned somewhere before anyone re-runs `npm test` expecting green. They are findings about
   *this* project, so they belong to this project's tracker (not a new MD under `temp/issues/`).
2. **Integration order.** `f270361` touches only `js/ai_settings.js`, `js/persistence.js`,
   `js/ui_theme.js` + three test files, so by inspection it collides with no other fleet
   track's files.
3. **One residual worth naming for the next session:** a jsdom-only unit case cannot see
   z-index, so the toast-vs-modal geometry argument lives in comments and in the deliberation,
   not in an assertion. If a future track moves `.be-feedback` above `100000`, the argument for
   the in-dialog confirmation must be re-checked (recall condition in
   `deliberation/counterfactual_ledger.md`).

## 6. Deviations, all recorded

1. Builders could not write (workspace write lease) → units executed by M-20 against the sealed
   briefs; recorded in `verification.md` §Deviations and in the JSONL lines.
2. The four confirmation cases live in `test/unit/beyond20_save_confirmation.test.js` instead
   of being appended to `byok_ai_settings.test.js`; that file's class-vocabulary whitelist was
   **extended** for the two state classes rather than relaxed.
3. A near-miss during U1: a backtick pair inside a comment in `js/ui_theme.js`'s CSS template
   literal closed the literal and produced 32 `SyntaxError: Unexpected identifier 'data'`
   failures while `node --check` stayed silent. Fixed and re-measured; both RED/green rows in
   §3 are post-fix.
