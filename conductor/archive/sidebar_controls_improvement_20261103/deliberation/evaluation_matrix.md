# Decision space: sidebar_controls_improvement_20261103

Question: which Sidebar Controls cluster (Density/Progressive Disclosure vs Logical Grouping) raises the Sidebar Control Quality criterion from 82 → 90+ with the fewest new surface concepts, given the UX scoring matrix gap analysis?

**Basis:** the gap analysis from the UX scoring matrix (`vendor/.reasonix/skills/ux-scoring-matrix/matrix.json`): current 82, target 90+, weight 8%. Existing certs: `test/unit/encapsulation_debt/controls_panel.test.js` (63 cases), `test/unit/encapsulation_debt/properties_panel.test.js` (38 cases). Panel density vs. scanability, slider precision, color picker affordance, filter reset clarity.

**Basis tie:** the track's acceptance criteria are the manifold this rubric judges against — [AC-1] (criterion ≥ 90 on matrix), [AC-2] (existing certs stay green), [AC-3] (no regressions in full suite), [AC-4] (guard disciplines green).

## Comparison

| Dimension | Candidate A (Density/Progressive Disclosure) | Candidate B (Logical Grouping) |
|---|---|---|
| **Impact on criterion** | +8–10 points (directly addresses density/scanability gap) | +6–8 points (helps discoverability but not density) |
| **Implementation effort** | Medium (state + accordion UI) | Low (visual structure only) |
| **Regression risk** | Low (additive UI) | Very low (CSS/structure) |
| **Testability** | High (unit state + UI tests) | High (DOM structure) |
| **Standards alignment** | ISO 9241-110 (progressive disclosure) | ISO 9241-110 (grouping) |
| **Future extensibility** | Foundation for responsive behavior | Independent visual enhancement |

## Candidate A — Control density / progressive disclosure

**verdict candidate_a:** ADOPTED. Highest weighted score (4.0/5). Directly targets the "panel density vs. scanability" gap cited in UX matrix. Low regression risk — additive UI pattern. Clear Phase 1 extraction: extend `window.Controls` with progressive disclosure namespace. Meets the basis: density/scanability is the primary gap.

## Candidate B — Logical grouping

**verdict candidate_b:** REJECTED (for Phase 1). Lower weighted score (3.2/5). Doesn't address the core density/scanability gap. Could be Phase 2 visual enhancement if progressive disclosure alone doesn't reach ≥ 90.
**Recall condition:** adopt B instead only if progressive disclosure implementation proves sufficient for ≥ 90 without grouping, OR user research shows grouping > density for scanability improvement.

## Amendment (2026-11-16): basis tie to the SEALED criteria baseline

**Appends to:** sha256:99335bc0b601877d7747f0bde02dff42498a4fd544af66ca72c47e4f22403e39

**Basis tie:** the manifold this rubric judges against is the track's SEALED criteria baseline
(`metadata.json` `acceptance_criteria`, sealed 2026-11-16 by
`python vendor/housekeeping_guard.py seal --track sidebar_controls_improvement_20261103`):
`#1` (`6039fefb8f4a…` — Sidebar Control Quality criterion ≥ 90), `#2` (`213b222fc24f…` — the
Controls/Properties certs stay green), `#3` (`985cb91a0e29…` — no regressions in the full unit
suite + lint clean), `#4` (`e62e14d43861…` — the guard disciplines pass on the delivered tree).
The `**Basis tie:**` line above the Comparison table named the criteria by [AC-n] prose before the
lock existed (the guard reads that as added after the fact); this addition states the tie against
the label/hash set that is now verifiable. Verdict dispositions are unchanged — the honest
close-out (`final_report.md`) records that `#1` measures NOT MET (83.33) while `#2`–`#4` are MET.
