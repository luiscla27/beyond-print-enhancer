# Counterfactual ledger — beyond27_panel_real_estate (M-27)

The cost of each REJECTED rival, stated so a later session can re-open a decision knowingly instead
of by accident.

## D1 — panel real estate

- **Without A (narrower fixed defaults)**: every wide-viewport user loses density they wanted and
  every spec that pins panel geometry silently changes meaning; the label-starvation defect that
  BEYOND-9's measurement record rejected (229px row → 66px left for 83px of content) is re-created.
  Cost: a regression traded for the appearance of a fix; AC-3 gets harder while AC-1 claims victory.
- **Without A (auto-fit)**: panel width becomes a function of the longest layer name, so geometry
  gates become content-dependent and flaky, and the user still cannot say "narrower, please".
  Cost: determinism of the whole browser suite.
- **Without A (collapse-only)**: the card closes with nothing changed. Cost: the card re-opens.

## D2 — layer density

- **Without A (strip back in the row)**: re-litigates a decision that was settled by measurement
  (2026-10-26) with no new numbers, and starves the label — actively worsening AC-3. Cost: two ACs
  regress in the same commit.
- **Without A (hover-only disclosure)**: a control that exists only on hover is unreachable on
  touch, invisible to the keyboard walk, and the repo already measured this exact "no way back"
  failure (`js/ui_theme.js:1805-1816`). Cost: an a11y regression in the panel that BEYOND-11 just
  brought to AA.
- **Without A (deferred density toggle)**: a user with 20 layers still pays comfortable spacing
  after the fix. Cost: comfort, bounded, and re-openable as its own card — which is why D is deferred
  rather than rejected.

## D3 — truncation

- **Without A (wrap)**: reintroduces the measured 32px vs 39.6px row-height bug and makes group
  height content-dependent. Cost: AC-2 fails while AC-3 is pursued.
- **Without A (rename modal as the answer)**: a screen-reader user has no way to learn a layer's
  name at all — the icon buttons' `aria-label`s name their own actions, not the layer. Cost: a
  recoverability hole in the accessibility tree, invisible to pixel review.

## D4 — verification

- **Without A (env-gated spec)**: the issue is delivered green whether or not anything changed,
  because `PANEL_MEASURE !== "1"` skips. Cost: the verification itself becomes the defect.
- **Without A (unit only)**: jsdom does not lay out, so every assertion is about the strings the
  implementation wrote. Cost: exactly the "inference, not measurement" failure the fleet forbids.

## D5 — Builder split

- **Without A (mega-Builder)**: one context holds three ACs, produces one diff with three intents,
  and a YELLOW interrupt leaves nothing verifiable half-landed. Cost: auditability of the progress
  log, which is the fleet's only cross-session memory.
- **Without A (parallel in one worktree)**: measured `TRACE.md` lease contention starves concurrent
  writers in the same tree. Cost: the exact stall the budget protocol exists to avoid.

## Seal

Five decision points, five ADOPTED (D5's rivals all rejected). One candidate (D2-D, the persisted
compact-density toggle) is DEFERRED with its cost stated and its re-open path named.
