# Counterfactual Ledger — accessibility_rescore_20261112 Phase 1 Cluster Nomination

Every candidate that entered the record is accounted for here: the two that were RETAINED for a later
phase, and the two shapes that were NOT CARRIED AS CANDIDATES at all. Nothing was rejected outright,
which is why there is no `REJECTED:` section — a rejection section with nothing under it would have
claimed a verdict the matrix never stated.

## RETAINED FOR A LATER PHASE

### candidate_b.md — Focus Management (Phase 2 candidate)

**Recorded verdict:** RETAINED, not admitted for Phase 1 (`evaluation_matrix.md`, verdict for
`candidate_b.md`). The reason it did not win Phase 1 is risk sequencing, not merit: it is the only
cluster that can move SC-C3 (keyboard reorder, P0, currently 3-4), but it needs one new top-level
binding plus an injection-order dependency, and its predecessor defer condition — "focus logic isn't
scattered across 3 IIFEs in `js/main.js`" — has not been audited.

**Recall condition:** Promote this candidate to the next phase the moment EITHER of these becomes
true, and not before: (a) a focus-logic audit of `js/main.js` finds fewer than 3 IIFEs carrying focus
code, so the defer condition is met and extraction is cheaper than assessed; or (b) the admitted
contrast cluster has landed AND the re-scored accessibility criterion still sits below 90 while
SC-C3 remains at 3-4 — at that point focus is the next-largest lever and the audit is owed anyway.

### candidate_c.md — Residual Names/States (Phase 3 candidate)

**Recorded verdict:** RETAINED, not admitted for Phase 1 (`evaluation_matrix.md`, verdict for
`candidate_c.md`). It is admissible on all four criteria and covers all 13 accessibility-mapped
scenario cells, but its leverage is masked while SC-H3 sits at the floor: a criterion dominated by one
1.0 cell cannot be moved by announcements until that cell is raised.

**Recall condition:** Promote this candidate when ANY of these is measured true: (a) after the
admitted contrast cluster, the criterion reads ≥ 80 but < 90, so announcement gaps are the next
largest delta; (b) a screen-reader pass finds competing live regions (a toast and a progress region
both `aria-live="assertive"`), which makes the work urgent for correctness rather than scoring; or
(c) a later feature (BEYOND-19 progress, BEYOND-20 toast) adds a new live region with no ARIA, which
the cluster must then cover to keep the tree coherent.

## NOT CARRIED AS CANDIDATES

These two shapes were considered while framing the deliberation and never became `candidate_*.md`
files, because each is a mechanism variant of an existing candidate rather than an independent
alternative. They are recorded so the next session does not re-derive them as new ideas.

**Recall condition (for this section):** Re-open this section only if the admitted cluster's in-place
mechanism fails its own fastest falsifier — i.e. if the standard-mode contrast floor cannot be cleared
by token and rule edits in the existing files. In that case the two mechanism variants below become
the first two things to re-examine, in the order written.

### Cluster D — New Module Extraction for Contrast (mechanism variant of candidate_a)

**Reason not carried:** the acceptance criteria are mechanism-neutral for contrast — the survival
path (WCAG AA ratios measured by the G-CONTRAST gate) is the same whether implemented as in-place
token patches or as a new `js/contrast.js` module. A module adds injection-order risk and a
`debt_harness.js` mirror obligation without changing the measured outcome, so the in-place mechanism
is strictly simpler for identical criterion impact.

**Recall condition:** Re-open this variant if the in-place token patches cannot reach WCAG AA across
all 41 measured pairs — specifically if a pair fails because the token architecture prevents a
standard-mode fix without regressing HC mode. A dedicated module would then be the escape hatch.

### Cluster E — Combined Focus + Names/States Module (mechanism variant of candidate_b + candidate_c)

**Reason not carried:** merging focus management and names/states into a single
`js/accessibility_runtime.js` would create a module with two unrelated failure modes (injection order
vs. competing live regions) and two different verification instruments (keyboard tab-through vs.
screen reader), which reduces falsifiability rather than increasing it.

**Recall condition:** Re-open this variant only if a later phase requires BOTH clusters to be
extracted into modules AND they are measured to share more than half of their injection-order
infrastructure. Short of both, the two stay separate.

---

**Decision recorded:** 2026-11-12
**Decision ID:** `d-accessibility_rescore-phase1-cluster-a`
**Projection:** `decision_projection.md`
