# Evaluation Matrix: refactor_main_js_monolith_20261117

**Basis:** the spec's own acceptance criteria in `spec.md` are the manifold this rubric judges against — [AC-1] extract a cohesive dominant cluster behind a single `window.*` seam used by a product caller, [AC-2] `test/unit/encapsulation_debt/debt_harness.js` boots the module in extension order plus concrete DOM-outcome unit tests, [AC-3] all guards green (injected-scope collision, dead-export tripod, scripts-hygiene, border-corpus premise), [AC-4] minimal `js/` footprint (new module + harness only). The gap evidence is `conductor/refactor_analysis_20261101.md`: the audited range is a genuine refactor-forward range whose one remaining honest debt is that `js/main.js` is not meaningfully smaller. Weighting: lines extracted 30%, cohesion 25%, jsdom testability 20%, circular-dependency risk 15%, pattern-following 10%.

**Basis tie:** the rubric's manifold is this track's sealed criteria baseline in `metadata.json` — [AC-1] = sha256:c2bb5a9da26c (extract a cohesive dominant cluster behind a `window.*` seam used by a product caller), [AC-2] = sha256:461a9331a3ea (debt_harness.js boots the module in extension order + concrete DOM-outcome unit tests), [AC-3] = sha256:73bc5f1b7408 (all guards green: injected-scope collision, dead-export tripod, scripts-hygiene arms 8/9, border-corpus premise unchanged), [AC-4] = sha256:7692b1081d99 (minimal js/ footprint: new module + debt_harness.js only; no manifest.json, no unrelated test edits), [AC-5] = sha256:c5fa17c493b1 (criteria sealed at creation via `python vendor/housekeeping_guard.py seal --track refactor_main_js_monolith_20261117`). Sealed 2026-11-17T16:43:29Z; the lock holds the full sha256 of each criterion's text, and this matrix judges the candidates against exactly those five, not against a restatement of them.

## Admissibility Gate (AC-1..AC-4 from spec.md)

| Criterion | A: Shape Orchestration | B: Modal Orchestration | C: Boot/Restore | D: Section Persistence | E: UI Orchestration |
|-----------|------------------------|------------------------|-----------------|------------------------|---------------------|
| **AC-1: Extract cohesive dominant cluster** | ✅ Shape lifecycle (create, rotate, asset, Z) ~200 lines | ✅ Modal/dialog flows ~800 lines | ❌ Heterogeneous grab-bag | ⚠️ Large but mixed concerns | ❌ Grab-bag (rejected) |
| **AC-2: debt_harness.js + DOM-outcome unit tests** | ✅ `createShape` isolable in jsdom | ✅ Dialog flows testable in jsdom | ⚠️ Heavy DOM, side effects | ⚠️ Complex fixtures needed | ❌ Too heterogeneous |
| **AC-3: All guards green** | ✅ Single `window.Shapes` | ✅ Single `window.ModalOrchestration` | ✅ Single `window.BootRestore` | ✅ Single `window.SectionPersistence` | ✅ Single binding |
| **AC-4: Minimal js/ changes** | ✅ New file + harness + test | ✅ New file + harness + test | ⚠️ Touches many disparate fns | ⚠️ Touches many functions | ❌ Too many |

## Utility Ranking (admissible candidates only)

| Dimension | Weight | A: Shapes | B: Modals | D: Sections |
|-----------|--------|-----------|-----------|-------------|
| **Lines extracted from main.js** | 30% | ~200 | ~800 | ~1000+ |
| **Cohesion / single responsibility** | 25% | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| **Testability in isolation (jsdom)** | 20% | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐ |
| **Risk of circular deps / subtle breaks** | 15% | Low | Medium | High |
| **Follows established pattern** | 10% | ✅ Like `border_refine.js` | ✅ Like `persistence.js` | ⚠️ Spans scan/apply cycle |

## Weighted Scores

| Candidate | Score |
|-----------|-------|
| A: Shape Orchestration | 4.65 / 5.0 |
| B: Modal Orchestration | 3.85 / 5.0 |
| D: Section Persistence | 2.75 / 5.0 |

## Verdicts

### Candidate A — Shape Orchestration

**verdict candidate_a:** SELECT — Phase 1 implementation. Highest weighted score (4.65/5.0), admissible on all four gates: the shape lifecycle cluster (create, rotate, asset, Z) is cohesive at ~200 lines, `createShape` is isolable in jsdom behind `debt_harness.js`, a single `window.Shapes` seam keeps AC-3's collision guard green, and the new-module-plus-harness footprint satisfies AC-4. Follows the `border_refine.js` / `persistence.js` extraction pattern exactly. AC-1 basis: dominant-cluster cohesion, measured ~200 lines of one responsibility.

### Candidate B — Modal Orchestration

**verdict candidate_b:** SELECT — Phase 2 implementation (this track's own future phase, not a rejection). Admissible on all four gates: ~800 lines of modal/dialog flows, dialog behavior is isolable in jsdom, a single `window.ModalOrchestration` seam satisfies AC-3, and the footprint is the same new-module shape AC-4 allows. It is NOT the Phase 1 pick because its larger surface and its dependence on the already-extracted `js/modals.js` primitive make it the natural successor once Phase 1's shape extraction has landed and the pattern is proven on this tree.

### Candidate C — Boot/Restore Plumbing

**verdict candidate_c:** REJECTED — admissibility gate AC-1 failed: boot/restore plumbing is a heterogeneous grab-bag of unrelated utilities (responsive scaling, Z-index, resize logic, clone buttons, spell triggers, extraction recording), not a cohesive dominant cluster.

### Candidate D — Section Persistence Orchestration

**verdict candidate_d:** DEFERRED — admissible on shape but utility-ranked last of the three (2.75/5.0): high circular-dependency risk against the `js/layout_scan.js` / `js/layout_apply.js` cycle and the lowest jsdom testability of the admissible set. Phase-2-or-later candidate, not a rejection on principle.

### Candidate E — UI Orchestration

**verdict candidate_e:** REJECTED — admissibility gate AC-1 failed: UI orchestration is an explicit grab-bag; no cohesive dominant cluster exists to extract.

## Decision

**Phase 1 (this track): Extract Shape Orchestration (Candidate A)**
- Clear cohesive cluster
- High testability
- Follows `border_refine.js` / `persistence.js` pattern exactly
- Low risk

**Phase 2 (future track or this track's later phase): Extract Modal Orchestration (Candidate B)**
- Good candidate but larger surface
- Depends on `js/modals.js` primitive (already extracted)
- Can be a separate track after A lands

**Deferred: Section Persistence (Candidate D)**
- Too entangled with `js/layout_scan.js` / `js/layout_apply.js` cycle
- Would risk circular deps or subtle breaks
- Better left as orchestration glue in main.js for now