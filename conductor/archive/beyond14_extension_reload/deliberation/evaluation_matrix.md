# evaluation_matrix.md — beyond14_extension_reload (M-14)

OSD (subspace deliberation) run 2026-11-08 by Manager M-14, over the track's own acceptance criteria
(`metadata.json` AC-1..AC-7) **and** the BEYOND-14 card's four product criteria.

## Decision space

**Question.** Given that BEYOND-14's product code and its reload-persistence spec are already on the
base commit (`a47f87a` — `test/browser_e2e/byok_settings_persistence_types.spec.js`, 5 cases, landed
with `d99d16e` "Huge Revamp (#43)"), *how does this Manager discharge AC-1..AC-7 as measured facts
without spending the fleet's budget re-doing delivered work or destabilising eleven sibling
worktrees?*

**Basis (measured, not assumed).**

| # | Fact | Where it was measured |
|---|---|---|
| F1 | The sibling spec covers exactly the four customization types the card names, plus the undo-stack criterion. | `test/browser_e2e/byok_settings_persistence_types.spec.js:76` (custom shape), `:119` (border selection), `:154` (layer state / Screen-only), `:201` (template), `:241` (undo stack 0-deep + boot-restore toast) |
| F2 | The card names `byok_settings_persistence.spec.js` specifically for the extension work. | card AC-1 in `temp/scratch/yt_beyond14.json`; that file holds 6 **credential-only** cases (`:82`..`:192`) |
| F3 | The credential spec is a **shared-page, ordered, stateful** suite: one `page` is booted in `before` and every case mutates it. | `test/browser_e2e/byok_settings_persistence.spec.js:41-49` (`let page; before(... page = await bootPage(ctx))`) |
| F4 | The types spec is **page-per-case**: each case boots and closes its own page. | `test/browser_e2e/byok_settings_persistence_types.spec.js:76-113`, `:119-149`, `:154-196`, `:201-236`, `:241-315` |
| F5 | The undo/toast case already measured a **stale-toast race** in a shared context once, and was fixed by arming the observer before the content script boots. | `test/browser_e2e/byok_settings_persistence_types.spec.js:262-289` (the "MEASURED 2026-10-26 both ways" note) |
| F6 | The per-file npm-alias roster guard is unaffected by moving/renaming *test cases* (it counts `test:e2e:*` aliases, pinned at 44). | `test/unit/e2e_plumbing_guard.test.js:196` (`ROSTER_AFTER = 44`) |
| F7 | `spec_inventory.json` records per-file **counts** only (`"file"`, `"tests"`), and is regenerable by a script, so a title rename is invisible to it. | `test/browser_e2e/spec_inventory.json:65-67` (`byok_settings_persistence_types.spec.js`, `tests: 5`); `scripts/gen_spec_inventory.js` |
| F8 | The full browser matrix is 88 spec files; each boots a real Chromium against the live demo sheet. | `ls test/browser_e2e/*.spec.js` → 88; `test/browser_e2e/_helpers/dom.js` `DEMO_URL` |

## Candidates

| Candidate | One-line shape |
|---|---|
| **A** | *Measure-only close-out* — accept the sibling `_types` spec as AC-1's vehicle; every AC is discharged by a Builder unit whose deliverable is a command + a count. No product or test code changes. |
| **B** | *Literal AC-1 merge* — physically move the 5 type cases into `byok_settings_persistence.spec.js`, delete the sibling file, regenerate `spec_inventory.json`. |
| **C** | *Gate naming* — mark the four type cases `(G-PERSIST)` in their titles so the card's gate is selectable by name (`--grep "G-PERSIST"`) instead of only by file. Zero assertion changes. |
| **D** | *Full matrix re-certification* — run all 88 browser specs as AC-6's evidence set. |

## Comparison

| Dimension (weight) | A measure-only | B literal merge | C gate naming | D full matrix |
|---|---|---|---|---|
| Card AC-1 fidelity (25%) | **Intent met, literal form not** (F1 vs F2) | **Literal met** | Neutral | Neutral |
| Card AC-4 fidelity — "gate G-PERSIST passes" (20%) | Weak: the gate exists but is not *named*, so it is only addressable as "this file" | Neutral | **Literal met** — `--grep "G-PERSIST"` selects exactly the four cases | Neutral |
| Evidence strength (20%) | High — per-AC command + count | High | High, and re-runnable by gate name | Highest (whole-suite regression) |
| Wall-clock + tokens (15%) | Low (5 cases × reload) | **High** — merged file re-runs 11 cases, plus a full 5-case re-verification after the move | **Lowest** — title-only, one re-run | **Very high** — 88 files, hours, live-network flake surface |
| Regression risk (10%) | None (read-only) | **Real** — F3/F4/F5: a page-per-case case with a pre-boot observer would be dropped into a shared-page, stateful suite whose earlier cases leave toasts and store state behind (the exact race F5 already measured once) | None (assertions untouched, F7 keeps the inventory honest) | Low per-case, but the flake budget is spent on specs this card does not own |
| Collision risk with the 11 sibling Managers (10%) | None | Touches the file BEYOND-23 (undo stack) and BEYOND-15 (layer reorder) are most likely to amend | None — title text only | Conflicts with every other Manager's e2e budget (shared demo host) |
| Reversibility (—) | n/a | git-revertible but re-verification is expensive | One-line-per-case revert | n/a |

## Verdicts

- **A — ADOPTED as the baseline** (see `candidate_a_measure_only.md`).
- **B — REJECTED** on the measured premise mismatch F3/F4/F5 (see `counterfactual_ledger.md` C1; recall
  condition recorded there).
- **C — ADOPTED, bounded** (see `candidate_c_gate_naming.md`): a single Builder unit renames four case
  titles. This is the *only* code-shaped change this Manager authorises, because it converts AC-4 from
  "true if you read the file" into "true when you grep it".
- **D — REJECTED** on cost/ownership (see `counterfactual_ledger.md` C2).

**Adopted combination: A + C.** Every AC in `metadata.json` is then discharged by a command + a count,
and the card's own four criteria each have an addressable vehicle:

```
criterion 1 (four types covered) → --grep "G-PERSIST" (4 cases)
criterion 2 (all types persist across reload) → the same 4 cases' post-reload assertions
criterion 3 (undo stack cleared with notification) → the 5th case
criterion 4 (gate G-PERSIST passes) → the same greppable selection, green
```
