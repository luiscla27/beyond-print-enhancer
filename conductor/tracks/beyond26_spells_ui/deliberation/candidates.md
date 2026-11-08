# Deliberation index — beyond26_spells_ui (M-26)

Deliberation: **required** — this Manager nominates **three** genuinely contested decision points,
not one single-answer choice, so the inherited orchestrator verdict (deliberation B: per-AC Builder
units) is carried for GRANULARITY ONLY and the three decisions below are deliberated here.

Card under delivery: **BEYOND-26** — “Spells UI: the spell Details affordance and the SPELLS
tab/rows are never demonstrated”. Verbatim ask from the card body: *“Add e2e coverage that opens the
SPELLS tab, shows spell rows, and exercises Details.”*

## Decision point 1 — the shape of the demonstration

| Candidate | Shape | Verdict |
|---|---|---|
| A1 | ONE page instance, TWO measured phases: measure the host sheet BEFORE the extension is injected (SPELLS tab state + visible spell rows), then inject the production file list into the SAME page and re-measure after the product's own `navToSection("Spells")` boot step | **ADOPTED** |
| A2 | Extend the existing `spell_detail_sections.spec.js` with visibility assertions only (no tab phase) | REJECTED |
| A3 | Manual/played demo recorded as a video artifact, judged by the vision seat | REJECTED |
| A4 | Two spec files (a pre-boot probe + a post-boot demo) | REJECTED |

Rejection costs are in `counterfactual_ledger.md`.

## Decision point 2 — the form of the closure artifact (card AC #2)

| Candidate | Form | Verdict |
|---|---|---|
| B1 | Flag-gated closure camera (`SPELL_SHOTS=1`) writing PNGs **plus** a JSON measurement record into `conductor/tracks/beyond26_spells_ui/artifacts/` (tracked) | **ADOPTED** |
| B2 | Write PNGs under `vendor/docs/…` (the BEYOND-18 capture spec's location) | REJECTED |
| B3 | Text-only evidence (the mocha result + a DOM dump), no pixels | REJECTED |
| B4 | Unconditional screenshots inside the always-on demonstration spec | REJECTED |

## Decision point 3 — whether the product changes

| Candidate | Scope | Verdict |
|---|---|---|
| C1 | No product change: demonstrate the affordance **as shipped** (`.be-spell-details-button` is `display:none` until `.ct-spells-spell:hover`, `js/print_styles.js:419-422`) | **ADOPTED** |
| C2 | Make the Details button always visible so a camera cannot miss it | REJECTED (recorded as an observation, not a fix) |

## Builder granularity carried from the orchestrator

Orchestrator deliberation B (per-AC Builder units) is inherited verbatim: one Builder unit per card
criterion, Manager-authorized split where a unit is oversized. Mapping used by this track:

| Unit | Card / track criterion | Builder |
|---|---|---|
| U2 | BEYOND-26 AC #1 — the defect class confirmed/absent by the project's OWN e2e (SPELLS tab opened, rows shown, Details exercised) | B-261 |
| U3 | BEYOND-26 AC #2 — closure artifacts attached (pixels + measurement record) | B-261 |
| U4 | Track AC-5 — guard suite green (`npm run lint`, unit, e2e) + deliberate `spec_inventory.json` regeneration | Manager (verification duty, not product work) |
| U5 | Track AC-1/2/3/4/6/7 — registry, progress log, handoff instrument, commits | Manager |

Seal: 3 decision points deliberated, 3 candidates ADOPTED (A1, B1, C1), 6 rejected with stated
costs; granularity inherited. This directory is the record; `metadata.json` carries the summary.
