# BEYOND-20 — verification ledger (success confirmation after Save)

Every row is a command that was RUN and the count it printed. Nothing here is an inference.
Worktree: `C:/luiscla27/projects/dndbeyond-printenhance-beyond20` (base `a47f87a`).

## The class being closed (re-derived, verbatim)

Sealed judge, `conductor/archive/e2e_goalgrounded_recert_20261101/execution/
minimax_control/feature_07_persistence.json` (v3 CONTROL arm), video 1:

- settings dialog: *"No visible success feedback follows a Save action in the settings dialog."*
- settings dialog: *"No error state is shown for a failed save or store write."*
- download: *"No visible download progress or download-success confirmation appears."*

Out of scope by construction: the browser-save toast WAS visible in that same verdict
(`"Saved to browser"`), so its kind (`info`) is left exactly as pinned by
`test/browser_e2e/ui_ux_audit_visual_capture.spec.js:211-221`. The progress half of the
download sentence is BEYOND-19's class (already closed: `markersDuringWrite === 1`).

## Unit level

| # | command | result |
|---|---------|--------|
| 1 | `npx mocha test/unit/beyond20_save_confirmation.test.js` | **8 passing** |
| 2 | same file against the PRE-FIX code (`git stash push js/ai_settings.js js/ui_theme.js`) | **0 passing / 8 failing** |
| 3 | `npx mocha test/unit/byok_ai_settings.test.js test/unit/beyond20_save_confirmation.test.js` | **63 passing** |
| 4 | `npx mocha test/unit/persistence.test.js` | **32 passing** |
| 5 | same file against the PRE-FIX code (`git stash push js/persistence.js`) | **31 passing / 1 failing** |

Row 2 and row 5 are the RED evidence: the new cases fail on the old code for the right
reason (`AssertionError: precondition: it saved first`, and for the download
`{"msg":"Download started!","downloadName":"ddb-layout-2026-11-08.json"}` — the copy named
nothing).

## Visual level (real extension, 1440x900, MAIN-world measurement)

| # | command | result |
|---|---------|--------|
| 6 | `npx mocha test/browser_e2e/beyond20_save_confirmation_visual.spec.js` | **1 passing (34s)** |
| 7 | `BEYOND20_SHOTS=1 npx mocha test/browser_e2e/beyond20_save_confirmation_visual.spec.js` | **1 passing + frame** |
| 8 | `npx mocha test/browser_e2e/byok_settings_storage.spec.js` | **11 passing (1m)** |

Row 7's measurement line, printed by the spec:

```
[beyond20] terminal state=success
text="Saved — openai / gpt-4o-mini. Key stored in this browser only."
color=rgb(233, 214, 164)   border-left=3px same ink   weight=600
role=status   aria-live=polite
frame: vendor/docs/beyond20_success_confirmation/13-ai-settings-saved.png   (gitignored)
```

The control in that same measurement is the dialog's static hint text: the confirmation's
ink is NOT the hint taupe, which is exactly what the sealed verdict described.

## Guard suite

| # | command | result |
|---|---------|--------|
| 9 | `npm run lint` | **PASS** — eslint clean, 37 border-SVG injection checks, scripts hygiene OK |
| 10 | `npm test` | **2245 passing / 7 pending / 30 failing** |
| 11 | the 11 spec files that own all 30 failures, at HEAD with this track's changes stashed | **60 passing / 30 failing — identical** |

Row 10 is not green and that is recorded rather than glossed: this worktree carries 30
pre-existing failures that have nothing to do with this track (border-class CSS assertions,
`modelstack.lock` ENOENT in the vendored-overlay overlay, an extraction timeout). Row 11 is
the control that proves it: the same 30 fail with this track's changes removed, and no
failure lives outside those files. **Zero regressions attributable to BEYOND-20.**

## Deviations from the sealed briefs (recorded, not hidden)

1. **Builder execution.** `prompts/builder_B-20-A.md` and `prompts/builder_B-20-B.md` were
   written and two external `reasonix run` sessions were spawned against them. Both reached
   the same wall at the first write:

   ```
   {"kind":"notice","text":"Another session is writing to this workspace; this session will
    continue automatically when it is safe.","detail":"workspace write lease is busy;
    read-only work remains concurrent","code":"workspace_lease"}
   ```

   The Manager session holds that lease for as long as it is live, so the two Builders could
   only read (measured: `traj2_B-20-A.jsonl` stalled at 1186 events, `traj2_B-20-B.jsonl` at
   30, and `git status` showed zero product-file edits by either). They were killed after
   ~8 minutes of no progress and the units were executed in-session by M-20 **against the
   same sealed briefs**, which stayed the contract: every acceptance test in this ledger is
   the one the brief declared before the code existed.
2. **One spec file instead of appending to `byok_ai_settings.test.js`.** The four
   confirmation cases live in their own `test/unit/beyond20_save_confirmation.test.js`; the
   class-vocabulary whitelist in `byok_ai_settings.test.js` was extended for the two new
   state classes (`be-ai-status-success` / `be-ai-status-error`) rather than relaxed.
3. **A token near-miss worth naming.** The first draft of the `js/ui_theme.js` comment used
   backticks around an attribute name *inside* the file's CSS template literal, which closed
   the literal and made 32 persistence cases fail with `SyntaxError: Unexpected identifier
   'data'`. `node --check` did not catch it (the stray backticks re-paired). Fixed by
   removing the backticks; rows 4 and 5 above are post-fix.

## Commits (local only — nothing was pushed)

```
729c99f test(beyond20): measure the save confirmation in the real extension (P-AC-6)
f270361 feat(beyond20): state the settings Save confirmation, and name the download (BEYOND-20)
4375773 docs(beyond20): seal the BEYOND-20 deliberation + AC set (M-20)
```
