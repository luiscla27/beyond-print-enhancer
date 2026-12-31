# Candidate M2 — Bulk visibility actions with explicit scope

**Drafted from**: `spec.md` alone. Comparison lives in `evaluation_matrix.md`.

## The mechanism

The SC-I2 "Large Character Sheet (100+ sections)" flow rates `click_interaction_count = 4`. Astra's
mechanism 2: add **"Hide matching" / "Show matching" / "Only show matching"** bulk visibility
actions with an explicit scope, display the affected count, and provide one clearly labelled
**filter reset** (the predecessor's gap analysis named "filter reset clarity" as a residual
defect — this mechanism pays that debt AND removes clicks).

## Which mapped cell it reaches

- **SC-I2.click_interaction_count 4 → 5** — if (and only if) I2's scenario contains repeated
  per-section visibility operations today. N sections toggled individually become one bulk action
  plus one reset.
- **SC-B1.click 4 → 5 possible secondary** — only if B1's scenario also includes multiple
  sections; Astra flags this as conditional, not assumed.
- Alone (with the B1 secondary) it can move the criterion 83.33 → 86.67 (26/30) or, with B1,
  83.33 → 88.33 (27/30 would need B2 too — see the matrix).

## Precondition (falsifiable — Phase 1 measures it)

Astra's caveat, adopted verbatim: *"an invented bulk task cannot establish movement in an
unchanged I2 scenario."* Phase 1's I2 baseline probe must show repeated section-level visibility
operations in the scenario as defined. If I2 is a single-operation scenario, M2 is inadmissible
for AC-1 and M3 becomes the substitute (Astra named this fallback explicitly).

## Implementation surface (to be verified in Phase 1)

Visibility/filter controls in `js/controls.js` (the predecessor's LAYOUT tray "Document"/grouping
surface), the existing section-state updater, batched rendering, undo. Expected shape: a scope
selector (all sections / matching filter / current selection), three labelled actions, an
affected-count readout, one reset control. Print CSS must never show the editor-only affordances.

## Regression risk

Confusing filtered scope with all sections; nested sections toggled unexpectedly; partial updates;
expensive repeated renders on 100+ sections (the SC-I2 scenario is precisely the performance
cluster — a mechanism that makes I2 slower fails its own `time_efficiency`=5 cell). Mitigation:
batched state update, one render pass, affected-count computed before mutation, performance probe
on the 100+ section fixture.

## Measurement

Replay the UNCHANGED SC-I2 scenario's actual target set. Compare individual operations against the
entire filter-plus-bulk sequence including reset. Assert identical visible section IDs and
unchanged unrelated settings. Count disclosure/selection/correction/confirmation actions; report
keyboard and dragging separately.
