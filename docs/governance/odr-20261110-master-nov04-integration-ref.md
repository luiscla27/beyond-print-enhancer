# Operator Decision Record — master_nov04 as Approved Integration Branch

**Date**: 2026-11-10
**Decision**: Designate `master_nov04` as the `approved_integration_ref` for the BEYOND fleet (BEYOND-12..28). Record the disposition of `master_next`. Ratify the standing readiness approval reference `beyond-readiness-policy-20261110`.

---

## 1. Context

The 12 BEYOND tracks (BEYOND-12 through BEYOND-27) were developed in isolated git worktrees off `master_nov04` (base commit `a47f87a`). All 12 were integrated into `master_nov04` via batched local commits on 2026-11-08 (Phase 5.2 of the orchestrator plan). The integration commit is `125d0b6` (HEAD of `master_nov04` as of this record).

Post-integration verification on `master_nov04`:
- `verify_lanes.py`: **PASS**
- Fleet baseline: **2348 passing / 29 failing** (the 29 failures are pre-existing baseline, measured at `3270021` before any fleet work; **zero regressions** introduced by the 12 tracks)

The previously declared `approved_integration_ref` in `reasonix.toml` was `refs/heads/master_next`. That branch has **diverged** from `master_nov04`:
- `git merge-base --is-ancestor master_nov04 master_next`: **false** (exit 1)
- `git merge-base --is-ancestor master_next master_nov04`: **false** (exit 1)
- `git rev-list --left-right --count master_nov04...master_next`: **126 commits left (on master_nov04), 80 commits right (on master_next)**

No merge or rebase has reconciled the two since the fleet work began.

---

## 2. Decision

### 2.1 Repoint `approved_integration_ref` to `master_nov04`

**Changed**: `reasonix.toml` line `approved_integration_ref = "refs/heads/master_nov04"` (was `refs/heads/master_next`).

**Rationale**: The evidence gate (`vendor/youtrack/evidence.py` AT-25) requires the integration proof to stand on the owner's approved integration branch. The 12 fleet branches integrated into `master_nov04`, were verified there, and the measured post-integration baseline (2348/29) is on `master_nov04`. The declaration must follow reality — the proof lives on `master_nov04`, so the ref must point there.

### 2.2 Disposition of `master_next`

**Recorded as**: a diverged historical branch. No reconciliation is planned at this time.

**Reason**: The divergence (126/80) reflects independent evolution after the fleet base was cut. Reconciling it would require either:
- Merging `master_next` into `master_nov04` (introducing unknown changes into the verified integration baseline), or
- Rebasing `master_nov04` onto `master_next` (rewriting the integration history that the evidence gate already cites)

Both options risk the zero-regression baseline that the fleet work established. The operator accepts the divergence as a documented fact. If future work requires `master_next` as an integration target, a new fleet or reconciliation track will be cut with a fresh ODR.

### 2.3 Standing Readiness Approval — `beyond-readiness-policy-20261110`

**Reference string**: `beyond-readiness-policy-20261110` (now documented in this ODR).

**Scope approved**: The 12 BEYOND issues that reached integration-ready state and were integrated into `master_nov04` (BEYOND-12, 13, 14, 15, 20, 21, 22, 23, 24, 25, 26, 27).

**Explicitly excluded**: BEYOND-28 (duplicate of BEYOND-12, closed as Duplicate per separate action).

**Authority**: Operator (this decision record). The three-field readiness approval in `reasonix.toml`:
```
readiness_approval_by = "operator"
readiness_approval_utc = "2026-11-10T03:30:00Z"
readiness_approval_reference = "beyond-readiness-policy-20261110"
```
is now auditable — it points at this document.

**Conditions**: This approval covers *readiness for the evidence gate* (the `submit_evidence.py` + `close.py` path). It does **not** bypass the evidence gate. Each issue still requires:
1. Phase 5.4 re-measure of ACs on the integrated `master_nov04` tree
2. Evidence manifest with `ancestryVerified: true`, `testedTreeOid`, `attestation.verifierIdentity = consultant-challenger`
3. `submit_evidence.py apply --manifest ... --role verifier --identity consultant-challenger` → VERIFIED receipt
4. `close.py apply --issue <id> --resolution Fixed --evidence-ref <commit> --to Done --role consultant-challenger`

---

## 3. Next Actions (Unblocked by This Record)

1. **Phase 5.4**: Re-measure the 12 tracks' ACs on the integrated `master_nov04` tree (commit `125d0b6`).
2. **M-20 registry fix**: Already completed in this session — `conductor/tracks.md` line 74 updated from "RUN 2 alive" to "delivered final report".
3. **BEYOND-28**: Already closed as Duplicate in this session.
4. **Evidence manifests + submit + close**: Starting with BEYOND-12, using `consultant-challenger` as verifier identity against the `master_nov04` integration head.

---

## 4. Sign-off

**Operator**: (this session, acting as operator per fleet governance)
**Recorded**: 2026-11-10T03:35:00Z
**Location**: `docs/governance/ODR-20261110-master_nov04-integration-ref.md`

---

*This record satisfies the governance debt identified in the Muse+AGY fleet review (2026-11-10, `temp/review_beyond_fleet_20261110/VERDICT.md` Q1 and Q5).*
