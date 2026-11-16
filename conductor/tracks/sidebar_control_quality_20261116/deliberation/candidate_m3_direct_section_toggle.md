# Candidate M3 — Direct section-visibility toggle on the sheet

**Drafted from**: `spec.md` alone. Comparison lives in `evaluation_matrix.md`.

## The mechanism

The SC-B1 "Toggle Section Visibility" flow rates `click_interaction_count = 4` (its
`visual_feedback` is already capped at 5). Astra's mechanism 3: place a labelled
**print-visibility button on each editable section header**, routed through the sidebar's existing
visibility state handler. Retain an editor-only placeholder or equivalent restoration path for
hidden sections.

## Which mapped cell it reaches

- **SC-B1.click_interaction_count 4 → 5** — if it eliminates opening a folded group, selecting a
  section, or another currently required action. Astra's caveat, adopted verbatim: *"merely
  shortening pointer travel does not establish click reduction."*
- It is Astra's named **substitute** when M2's precondition fails: "Otherwise substitute direct
  section toggling with measured B1.click +1."
- With M1 (B2.click 3→4), M3 completes the minimal path to 27/30 = 90.0.

## Precondition (falsifiable — Phase 1 measures it)

Phase 1's B1 baseline probe must show the current path requires ≥ 2 interactions beyond the toggle
itself (opening a folded group, selecting the section, navigating to the sidebar row). If B1 is
already a one-click toggle from the sheet surface, M3 is inadmissible for AC-1.

## Implementation surface (to be verified in Phase 1)

Section-header rendering/event delegation in `js/` (the sheet surface, NOT the sidebar panel),
the shared visibility handler `js/controls.js` already exposes (the predecessor's disclosure work
keeps state programmatically reachable — the same handler is reused, so sidebar and sheet can never
disagree), print CSS excluding editor decorations. Expected shape: one button per section header,
`aria-pressed`, routed through the existing handler; hidden sections keep an editor-only
placeholder with an explicit restoration path.

## Regression risk

Disappearing restoration controls (a hidden section with no way back is a data-state-safety gate
failure — the matrix's `data_state_safety` gate caps everything at 70 if violated); mismatched
sidebar state; accidental activation on the sheet; editor decorations leaking into print (the
predecessor's print-fidelity certificates). Mitigation: the restoration path is part of the
mechanism, not an afterthought; state is single-sourced through the existing handler; print CSS
excludes the affordance; the zero-click-preview and data-state-safety gates are re-run.

## Measurement

Start from the same tray state; toggle the same named section; include restoration when the
scenario requires it. Verify final print visibility. Preserve B1.visual_feedback = 5 (the
mechanism must not degrade the feedback the predecessor's work achieved). Count every
disclosure/selection/correction/confirmation action.
