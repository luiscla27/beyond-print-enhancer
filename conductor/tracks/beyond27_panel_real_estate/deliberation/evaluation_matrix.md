# Evaluation matrix — beyond27_panel_real_estate (M-27)

Scored against the premises in `candidates.md` §0. "Fails safely" = when the candidate is wrong, the
tree is still green and the defect is still visible; "measurable" = a command + a count can settle it;
"reversible" = the unit can be reverted without touching an unrelated behaviour.

## D1 — panel real estate (AC-1)

| Dimension \ Candidate | A resizable+persisted | B narrower fixed | C auto-fit | D collapse-only |
|---|---|---|---|---|
| Answers "too large while in use" | yes | half (relayouts everyone) | no (unbounded) | no (all-or-nothing) |
| Survives both viewport extremes | yes (user sets it) | no | no | yes, by removing the panel |
| Reversible | yes (default unchanged) | no (silent relayout) | no | n/a |
| Measurable (command + count) | yes (width delta, reload, clamp) | yes | no (content-dependent) | n/a (already ships) |
| Composes with existing controls | yes (P2/P3 stay) | yes | yes | is the existing control |
| New schema surface | one `be.ui` key | none | none | none |
| Risk of starving the sheet | bounded by clamp + media-query precedence | none | high | none (panel gone) |
| Verdict | **ADOPTED** | rejected | rejected | rejected |

## D2 — layer panel crowding (AC-2)

| Dimension \ Candidate | A density | B strip back in row | C hover-only strip | D density toggle |
|---|---|---|---|---|
| Reduces vertical cost | yes | yes | yes | yes |
| Loses no control | yes | yes | **no** (hidden by default) | yes |
| Contradicts a measured prior decision | no | **yes** (2026-10-26, 229px row) | yes (`ui_theme.js:1805-1816`) | no |
| Worsens AC-3 truncation | no | **yes** (starves the label) | no | no |
| Verification surface | ×1 | ×1 | ×1 + hidden-state probes | ×2 (two densities) |
| CSS-only / reversible | yes | no (DOM move) | no (state) | no (new pref + UI) |
| Verdict | **ADOPTED** | rejected | rejected | deferred (cost: heavy user keeps spacing) |

## D3 — title truncation (AC-3)

| Dimension \ Candidate | A title+accessible name | B wrap to 2 lines | C rename modal |
|---|---|---|---|
| Full text recoverable without mutating | yes | yes | no (it is a mutation path) |
| Screen-reader reachable | yes (`aria-label`) | yes | no |
| Keeps fixed row height (AC-2) | yes | **no** (32 vs 39.6px bug) | yes |
| Testable as an invariant | yes (`scrollWidth > clientWidth ⇒ title === text`) | no (layout-dependent) | n/a |
| Verdict | **ADOPTED** | rejected | rejected |

## D4 — verification (AC-4)

| Dimension \ Candidate | A new always-on e2e + units | B extend env-gated spec | C units only |
|---|---|---|---|
| Can fail (i.e. is a gate) | yes | **no** (`PANEL_MEASURE === "1"` skip) | yes |
| Measures rendered geometry | yes | yes | **no** (jsdom does not lay out) |
| Runs in CI by default | yes | no | yes |
| Fails fast on arithmetic | yes (unit half) | no | partly |
| Verdict | **ADOPTED** | rejected | rejected |

## D5 — Builder split (Manager duty)

| Dimension \ Candidate | A per-AC sequential | B mega-Builder | C parallel in one tree |
|---|---|---|---|
| Resumable from `fleet_progress.jsonl` | yes | no (one unit, opaque) | partly |
| Failure domain | one AC | three ACs | one AC, shared tree |
| Diff auditable per intent | yes | no | yes |
| Collision risk | none (sequential) | none | **high** (lease + git) |
| Wall clock | sum | shortest | shortest |
| Verdict | **ADOPTED** | rejected | rejected |

## D6 — Manager delivery evidence (metadata AC-1..AC-7)

| Dimension \ Candidate | A command+count ledger | B narrative report | C single e2e gate |
|---|---|---|---|
| Can fail (is a gate) | yes | **no** | partly (2 of 7 criteria) |
| Distinguishable from an inference | yes | **no** | no |
| Resumable from disk alone | yes | no | partly |
| Survives an interrupted Builder | yes (per-unit ledger lines) | no | no |
| Cost | one command per criterion | ~zero | six new instruments |
| Verdict | **ADOPTED** | rejected | rejected |

Detail and consequences: `candidate_d6_manager_delivery.md`.
