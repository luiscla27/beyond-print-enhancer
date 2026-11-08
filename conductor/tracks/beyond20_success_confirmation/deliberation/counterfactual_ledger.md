# counterfactual_ledger.md — beyond20_success_confirmation (BEYOND-20)

Every rejection on this track, with the measured reason and the condition that would flip the verdict.
The candidates are in `candidate_a_state_tokened_confirmation.md` and
`candidate_b_c_inadmissible.md`; this file is the ledger the guard reads.

## C1 — Candidate B: reuse the house toast for the settings save (REJECTED)

**Rejected because:** measured stacking bands. `.be-feedback` = `z-index: 800`
(`js/ui_theme.js:2006`); `.be-modal-overlay` = `position: fixed; inset 0; z-index: 100000` with
`rgba(0,0,0,0.7)` + `backdrop-filter: blur(4px)` (`js/print_styles.js:1586-1597`). A toast raised from
inside the AI-settings dialog paints BEHIND a 70%-black, blurred, full-viewport overlay: the fix would
be invisible, i.e. the finding would survive its own closure.
**Recall condition:** adopt B only if the toast lane is later moved above the modal band (or toasts are
re-parented into the overlay) for an independent reason. At seal time the bands are 800 vs 100000.

## C2 — Candidate C: a persistent "last saved HH:MM" stamp in the control panel (REJECTED)

**Rejected because:** it does not answer the certified sentence (the panel is behind the same overlay
the dialog occupies, so nothing is visible from inside the dialog), and it spends BEYOND-27's certified
class — panel crowding / real-estate — on a BEYOND-20 dialog finding. The fleet's one-issue-per-Manager
isolation exists to prevent cross-class fixes (orchestrator deliberation A).
**Recall condition:** adopt C only if a future re-certification still reports missing save feedback AND
the sampling shows the dialog confirmation was read and rejected as insufficiently durable. Neither is
observed; neither was sampled.

## C3 — D1: flip the Save-to-Browser outcome toast from `info` to `success` (REJECTED)

**Rejected because:** the sealed judge record CREDITS that toast ("Browser save provides immediate,
readable confirmation through 'Saved to browser.'"), and the product already PINS its kind: BEYOND-19's
e2e case asserts `be-feedback-info` for the save action's own toast
(`test/browser_e2e/state_feedback_save_to_browser.spec.js`: "the OUTCOME toast is unchanged"), and
`test/browser_e2e/ui_ux_audit_visual_capture.spec.js:221` asserts `/be-feedback-info/` on the same
surface. Changing it fixes a non-defect and breaks two live assertions.
**Recall condition:** if a re-certification reports *kind* confusion on the browser save ("a positive
message that does not read as success"), revisit — that is a different sentence than the filed one.

## C4 — D2: recolour the status line but keep the bare "Saved." copy (REJECTED)

**Rejected because:** T2. The judge's paragraph pairs two complaints (no success feedback, and no
error state); a confirmation that does not say WHAT was saved cannot be told apart from the dialog's
own static promises, and the pre-fix defect was precisely a correct-but-uninformative live region.
**Recall condition:** never on its own; D2 is a strict subset of A1 and would be recalled only if A2's
copy were found to leak provider/model data. It does not: both fields are already rendered in the form.

## C5 — D3: auto-dismiss the confirmation on a timer (REJECTED)

**Rejected because:** T4, and the sampling geometry of the finding itself. The judge reads video at
`fps: 5`; a confirmation that clears itself is a confirmation the certification can miss — the same
transience that makes the toast lane unsuitable for a modal answer (C1). The pre-fix node has no timer;
removing visibility is the fix, not adding expiry.
**Recall condition:** none. A timer can only make T4 worse.

## C6 — Reduced scope: fix only the settings dialog, drop the download-save half (CONSIDERED, NOT ADOPTED)

The download half (A2) is one string in `js/persistence.js` plus its unit case, and the judge names it
in the SAME bundle's Layer 2 ("No visible download progress or download-success confirmation appears").
Splitting it out would leave half of a certified sentence open with the AC set closed, which is the
"quietly narrowed scope" pattern this project's rules exist to block — so the track carries both halves
and states that the *progress* half (in-flight, not success) belongs to BEYOND-19 and is NOT claimed
here.
**Recall condition:** if the download half's copy ever needs a claim about the browser actually writing
a file, it must be withdrawn from this track — `a.click()` starts a download, it does not confirm one.
The shipped copy says "Download started", which is exactly what the code does.
