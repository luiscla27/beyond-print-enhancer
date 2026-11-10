# Evaluation matrix — beyond26_spells_ui (M-26)

Standalone extraction of the matrix summarized in `candidates.md`. Bases are declared per row so a
later session can see WHY a verdict was taken, not just what it was.

| Dimension \ Candidate | A1 (one page, two phases) | A2 (extend existing spec) | A3 (played demo video) | A4 (two spec files) |
|---|---|---|---|---|
| Answers the card verbatim (“opens the SPELLS tab”) | yes — the tab phase is measured before/after injection | no — never opens or attests the tab | visually yes, machine-checkably no | yes |
| Non-vacuous (can the check FAIL?) | yes — pre-injection rows must be hidden, post-injection visible | NO — a DOM-present assertion already passes today (MEASURED: the existing spec's 4/4 green run while the button is `display:none`) | no — no command/count | yes |
| Cost per default suite run | 1 browser boot (~33 s measured per case) | 0 extra boots | n/a (manual) | 2 boots |
| Reuses repo precedent | `beyond18_*` repro/closure split (one file, measured arms) | cheapest possible edit | none in this repo | none |
| Risk of a green run that proves nothing | low (before/after is the falsifier) | HIGH (this is the defect class the card names) | high | medium (state cannot be shared across processes) |

| Dimension \ Candidate | B1 (flag-gated shots + JSON in-track) | B2 (`vendor/docs/`) | B3 (text only) | B4 (always-on shots) |
|---|---|---|---|---|
| Survives a clean clone | yes — `conductor/tracks/…/artifacts/` is tracked (BEYOND-18 precedent: `conductor/archive/activation-overlay-be18/artifacts/*.png`) | NO — `git ls-files vendor` = **0**, `vendor/` is gitignored → evidence lives only on disk (the BEYOND-7 class) | yes | yes |
| Re-priceable by the vision seat that filed the absence | yes (pixels + numbers) | yes but ephemeral | no — the absence was priced from PIXELS | yes |
| Cost to the default suite | zero (flag-gated skip) | zero | zero | disk churn + slower runs + clobbers committed artifacts from a dirty checkout |
| Card AC #2 (“screenshot, e2e result, or build artifact”) | satisfied three ways | satisfied only locally | satisfied minimally | satisfied |

| Dimension \ Candidate | C1 (no product change) | C2 (always-visible button) |
|---|---|---|
| In scope for the card | yes — the card asks for COVERAGE | no — an unrequested interaction change |
| Preserves shipped print-surface behaviour | yes (hover reveal is deliberate, `js/print_styles.js:419-422`) | no — changes what prints/what the panel shows without a UX decision record |
| Leaves a record for the crowding track | yes — recorded as an observation | loses the observation |

## Adopted vs rejected (with the rejection cost)

| Point | Adopted | Rejected (cost) |
|---|---|---|
| 1 — demonstration shape | A1 one page / two measured phases | A2 (empty demonstration — asserts what already passed), A3 (no command+count), A4 (double boot, split narrative) |
| 2 — closure artifact | B1 flag-gated camera + JSON, track-owned, tracked | B2 (evidence outside version control), B3 (unre-priceable pixels), B4 (default-run cost + clobber risk) |
| 3 — product scope | C1 coverage only | C2 (scope creep + unreviewed interaction change) |

Verdicts: 3/3 ADOPTED.
