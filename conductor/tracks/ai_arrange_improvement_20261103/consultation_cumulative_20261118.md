Structural Validation Log — `ai_arrange_improvement_20261103` — 2026-11-18

Mode: clinical / binary assessment. No score raised unless AC met in artifacts.

### Dynamic Tracking — Cumulative Approaches

**Attempt 1 — Phase 0 nomination:** Premise: Cluster A justified by "cannot see or approve before apply", baseline 78.
Assessment: FAIL. Falsified on both counts. Logged correctly in Attempt 2/3. Preview existed at `1059ad3` / `55d4dc0` before track. 78 = `synthetic_proxy.current` OVERALL, not `ai_arrange`. Store `ai_arrange` = 89. Remediation acknowledged.

**Attempt 2 — HALT `45be40d`:** Action: stop dispatch, demand re-measure + owner D1-D3.
Assessment: PASS as stop, FAIL as measurement. Asserted "is at 89" without interrogating what 89 is. 89 = un-penalized raw mean of unchanged cells (31/35*20=88.57 rounded) with no `scenario_scores` in `evidence_current.json` -> `run.py` passthrough "Used criterion_ratings directly". Under same file's `{critical 0, major 1, minor 2}` global block, identical cells = 80.57. Flaw correctly identified in Attempt 3. Remediation acknowledged.

**Attempt 3 — Current session:** Action: filed `evidence_ai_arrange_rescore_20261118.json` (3x7 grid, verbatim from `evidence_complete.json` except one cell), `phase0_addendum_premise_measured_20261118.md`, hash-pinned OSD amendment, `metadata.json`/`evidence.json` corrections. Lift: SC-J2.visual_feedback 4->5. Proposed second lift SC-D2.visual_feedback withdrawn after `git merge-base --is-ancestor 55d4dc0 ab340d8` = YES. Verification: `ai_network_retry.spec.js` + `ai_network_retry_after.spec.js` 7/7 in real Chromium, `byok_arrange_roundtrip` 7/7, `byok_border_roundtrip` 7/7, `ai_layout_schema` 144/144, `ai_arrange`+3 guards 94/94, full suite 2484/0, lint clean. Instrument output 91.43.
Assessment: PASS on falsification discipline, PASS on Chromium receipt, PASS on guard non-regression, FAIL on closure logic (F1/F2 left undecided while printing 91.43 as apparent pass).

### Q1 — One-cell lift: honest or arithmetic-optimism?

Binary: CONDITIONAL PASS, fragile.

Structural validation: The delta is product-real and postdates the grid. At grid date: `js/ai_layout.js` returned `retryable:false` for 429, `js/ai_arrange.js:1230` gates Retry on `retryable && onRetry`, `readRetryAfter` required plain object while `js/background.js:576` supplies `Headers` -> 429 path offered NO retry, "Retry in <n>s" unreachable. Fix `e9b5410` makes it reachable. Chromium receipt proves reachability. That satisfies a necessary condition for visual_feedback 5.

Falsifiable claim it must survive to be honest:

> "SC-J2.visual_feedback was scored 4 at grid date on product behavior where 429 retry confirmation was unreachable, and post-`e9b5410` behavior meets the rubric's definition of 5 for visual_feedback (observable retry confirmation with countdown), as independently re-scored, not author self-scored."

Failure modes that would falsify it:
1. Rubric for 5 requires more than retry countdown (e.g., persistent preview + undo + confirmation). If so, 4->5 is over-claim.
2. Grid-era scorer's note at `temp/e2e_test_matrix_scored.md:434` "VERIFIED 2026-10-26: network error → retry → recovery" shows scorer believed retry worked at grid date. If 4 was assigned *assuming* retry worked, then the defect implies 4 was inflated and the correct grid-era value was <4, not that post-fix is 5.
3. Single-cell threshold crossing (31/7*20=88.57 -> 32/7*20=91.43) is maximally sensitive to scorer bias. Without independent blind re-score of all 7 mapped cells, it is arithmetic-optimism with better citations.

Current artifact meets (1) provisionally, fails (3) procedurally. Honest only if published as "author-proposed 91.43 pending independent re-score", not as measured fact.

What you are doing wrong: presenting a self-scored single-cell lift that crosses threshold as if it were a re-measure, without independent scorer and without re-scoring the other 6 mapped cells for regression.

### Q2 — Refusing to pick severity convention (F1)

Binary: FAIL. Strategic ambiguity.

`run.py` applies `severity_issues` GLOBALLY. Store `temp/ux_matrix/evidence_current.json` = `{0,1,2}` (-8). Standing re-derivation `conductor/archive/accessibility_rescore_20261112/phase4b_severity_rederivation.md` + owner decision 2026-11-15 = `{0,0,0}` (hand-written gitignored field, majors closed, minors unnamed). Your per-criterion grids adopt `{0,0,0}`.

Same cells: `{0,0,0}` -> 91.43 MET, `{0,1,2}` -> 83.43 UNMET.

Refusing to pick while printing 91.43 and declining to edit the store's global block leaves AC-1 formally undecided while the headline number reads as pass. That is not neutrality; it is selective reporting. Correct options: (a) obtain owner decision and mutate `evidence_current.json` to `{0,0,0}`, or (b) print BOTH with explicit conditional: "91.43 under re-derived convention / 83.43 under store convention — AC-1 undecided pending F1". You did neither. You adopted `{0,0,0}` in the new file while leaving the store contradictory.

What you are doing wrong: using a convention you refuse to commit to the source of truth.

### Q3 — Recommendation: ONE path

**Close track as AC-1 unmet-but-maximal. Do not claim AC-1 met. Do not stay in-flight.**

Reason: Two independent blockers prevent a met claim.

1. F1 is unresolved in the store. A met claim would be convention-dependent and therefore not SEALED. Staying in-flight pending D1-D3 would imply owners can retroactively redefine the instrument to make 91.43 count, which violates SEALED criteria.
2. F2 is accepted in full: `score_run_20261029.json` records category error — ×20 derivation from automated e2e composites reported as 1-100 usability score with no human study. If AC-1 means "AI Arrange is ≥90-good for humans", nothing in this repo measures it. Precedent `sidebar_controls_improvement_20261103` (83.33) and accessibility (85.00) closed unmet-but-maximal for exactly this reason.

Close with appendix: publish both calculations (91.43 / 83.43), attach Chromium receipts, record withdrawn SC-D2 lift, and file F1 as blocking defect for any future met claim. This preserves the one-cell fix as maximal automated-grid improvement without misrepresenting it as human usability.

Staying in-flight is incorrect because no further product delta is proposed; the only remaining work is an owner convention decision, which is not builder work.

### Q4 — Scenario-label drift (26/28 names mismatch)

Binary: CONTAINED for arithmetic, FATAL for prose auditability.

Arithmetic is ID-keyed. Cells keyed by ID match exactly between `matrix.json` and `temp/e2e_test_matrix_scored.md`; 91.43/83.43 arithmetic is safe.

Prose is name-keyed and therefore untrustworthy. SC-J2 = "Print with Custom CSS Injected" in `matrix.json` vs "Handle Network Failure During AI Generation" in scored.md:434. Every prior criterion movement justified by name ("SC-J2 must stay 3 — grep custom-CSS feedback → 0 hits") is therefore about the wrong scenario. This is sufficient reason to distrust every prior PROSE justification in the store, but not sufficient to invalidate ID-keyed arithmetic.

What you are doing wrong if you ignore it: allowing future reviewers to read the wrong scenario narrative for the cell you lifted. Filing without fixing is correct per scope, but you must now require full label reconciliation before any future criterion movement is accepted. Your current lift is exempt only because you cited ID + code path + Chromium receipt, not name.

### What you are doing wrong — summary

1. Single-cell self-score crossing threshold without independent re-score.
2. Printing 91.43 while leaving F1 undecided in the store — creates false pass impression.
3. Treating instrument output as usability evidence after category error was accepted.
4. Not yet reconciling `matrix.json` names, which poisons all name-based history.

Remediation for closure: keep artifacts as filed, add dual-convention table to addendum, explicitly state AC-1 unmet-but-maximal with reason F2, and log F1 as store defect blocking any future met claim.

---
provider=muse
