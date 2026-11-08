# final report — M-26: Spells UI Details (BEYOND-26)

Track: `beyond26_spells_ui` · issue **BEYOND-26** (`3-928`, msf_key
`BEYOND-CERT-SPELLS-DETAILS-FLOW-20261101-GOALGROUNDED-RECERT`) · fleet
`fleet_delegation_beyond12_28` · worktree `C:/luiscla27/projects/dndbeyond-printenhance-beyond26`
branch `beyond26_spells_ui` off `master_nov04` (`a47f87a`).
Status: **COMPLETE — integration-ready.** Delivered as local commits only; nothing pushed.

Delivery commits (local, on `beyond26_spells_ui`):

- `77a24a5` — test(e2e): demonstrate the SPELLS tab, its rows and the Details affordance (BEYOND-26)
  — 19 files, 1683 insertions: the two new specs, the three evidence frames + measurements, the
  regenerated `spec_inventory.json`, the track record and `conductor/tracks.md`.
- a follow-up `docs(track): record the delivery commit` for this hash.

## What the card asked for, and what was delivered

> "Add e2e coverage that opens the SPELLS tab, shows spell rows, and exercises Details."

Delivered as **test-layer coverage plus committed closure evidence**, with **no product change**:

| delivered | path |
| --- | --- |
| the demonstration spec (5 cases) | `test/browser_e2e/spells_tab_details_flow.spec.js` |
| the flag-gated closure camera | `test/browser_e2e/beyond26_spells_details_capture.spec.js` |
| closure evidence (3 frames + measurements) | `conductor/tracks/beyond26_spells_ui/artifacts/` |
| budget-threshold instrument (tested) | `conductor/tracks/beyond26_spells_ui/temp/lane_gate.js` |
| measurement record | `conductor/tracks/beyond26_spells_ui/verification.md` |

No file under `js/` was modified — measured: `git status --short js/` → no output.

## The two card criteria, measured

**AC #1 — the defect reproduced/confirmed by the project's own in-product e2e (not by re-reading the
judge record).** The pre-existing `spell_detail_sections.spec.js` is green (`4 passing (2m)`) while
proving nothing: it never opens the SPELLS tab and it activates buttons with `element.click()`,
which succeeds on a `display:none` control. The new spec measures the same page twice in one page
instance — before our scripts are injected and after the product's own boot step
(`js/boot.js:109` → `injectClonesIntoSpellsView` → `navToSection("Spells")`):

| | before injection | after boot |
| --- | --- | --- |
| SPELLS tab buttons | 1 | 1 |
| spell rows | **0** | **24** (24 visible, 24 inside the layout wrapper) |
| Details buttons in DOM | **0** | **24** |
| Details buttons visible at rest | — | **0** |
| Details buttons visible on hover | — | **1** (`display:block`) |

So the affordance is *armed but never visible* without a hover, which is exactly the class of gap the
filing named. A real hit-tested click on the revealed button then opens one `.be-spell-detail` inside
`#print-enhance-sections-layer`, titled with the clicked row's spell (`Concealed Shot`), body 544
characters carrying `Level` + `Range`; clicking the same row again does not duplicate it.

**AC #2 — closure evidence attached.** `SPELL_SHOTS=1 npx mocha
test/browser_e2e/beyond26_spells_details_capture.spec.js` → `1 passing (21s)` producing three PNG
frames (30,690 / 28,637 / 22,041 B) and `be26-measurements.json` (901 B), committed under the track's
own `artifacts/`. They are committed there rather than under `vendor/docs/` (the BEYOND-18 location)
because `git ls-files vendor` → **0 rows**: `vendor/` is untracked in this repository, so evidence put
there would exist only on disk. The three frames are: the reproduced absence (SPELLS tab, zero rows),
the armed rows with the Details button revealed on hover, and the opened detail section.

## Track ACs

| AC | verdict | proof (command → count) |
| --- | --- | --- |
| AC-1 track folder | MET | `ls conductor/tracks/beyond26_spells_ui/` → 7 entries (metadata.json, spec.md, plan.md, deliberation/, prompts/, artifacts/, temp/) |
| AC-2 registered | MET | `conductor/tracks.md` entry updated to measured status; corruption of the M-12 block reverted to HEAD |
| AC-3 Builders + log | MET (Builder-of-record) | B-261 external spawn, 9 rounds / 111,478 tokens, lease-BLOCKED; `prompts/handoff_B-261_20261108T172814Z.md`; `temp/fleet/fleet_progress.jsonl` one line per unit |
| AC-4 budgets + interrupt | MET | 4 polls (74.3 % of soft → GREEN); `lane_gate.js --selftest` → 6/6 boundary cases; live YELLOW path → handoff written |
| AC-5 guard suite | MET on the changed surface | `npm run lint` clean (+37 border-SVG checks/0 violations, scripts hygiene OK); smoke 11/11; unit+e2e+manifest 2235/7/31 — 1 failure was this track's (reverted) and 30 are pre-existing (stash-proved) |
| AC-6 all ACs measured | MET | `verification.md` (8 sections, command + count each); `spec_inventory.json` regenerated deliberately 88→90 files / 453→459 tests |
| AC-7 local commits only | MET | no `git push`; branch has no push upstream used |

## Corrections made during the track (kept, because they are the honest record)

1. **First run of the new spec was 1 passing / 4 failing.** Two real mistakes: the host tab strip was
   polled with a fixed 5.5 s sleep (it renders only after the character payload lands — measured absent
   at 5.5 s on a cold context), and the click used raw `page.mouse.click(cx, cy)` on the button's
   measured centre. Both fixed: `waitForSelector('button[data-testid="SPELLS"]')` and a Playwright
   element click (which hit-tests, so a blocked click fails loudly instead of silently doing nothing).
   The raw-coordinate path is documented in the spec's helper comment so nobody reintroduces it.
2. **`waitForFunction(fn, {timeout})` is wrong** — the second argument is the *page-function arg*, so
   the intended 25 s timeout silently became mocha's 30 s default. Fixed to `(fn, null, {timeout})`.
3. **A `test:e2e:spellstab` npm alias was added and then reverted.** The project's own guard
   (`test/unit/e2e_plumbing_guard.test.js`) pins the per-file script roster at 44 and tells you to use
   `--grep` instead; the guard caught it (`45 !== 44`). Reverted — `--grep` serves — and that failure is
   gone from the suite.
4. **`conductor/tracks.md` was found corrupted** in the working tree before any edit: the
   `beyond12_settings_export` block carried M-26 text. Reverted to HEAD, verified by an empty
   `git diff --stat`, then the correct entry was updated.

## Deviations (recorded decisions, not silent substitutions)

1. **The 3-level Builder channel is dead in this workspace; the Manager executed the units.** Builder
   B-261 ran as a genuine external `reasonix run` process with its brief, then measured exactly
   9 sampling rounds and stopped on `Another session is writing to this workspace; this session will
   continue automatically when it is safe.`, making no progress for 6 h 16 m. Two further external
   builder probes were killed by the harness's repeated-read guard. The interrupter-side handoff was
   written (`handoff_B-261_20261108T172814Z.md`) and the units were then executed by the Manager
   **as Builder-of-record** — the log lines and this report say so explicitly rather than recording a
   Builder that never delivered. The work is test-layer only, so the "no product code by the Manager"
   rule is not engaged.
2. **The full 90-file browser suite was not run.** `test:e2e` is on the order of hours of real D&D
   Beyond boots; the Manager had a finite turn budget. What ran instead is the set of specs that can
   possibly see this change: the new flow spec (5/5), the new camera (1/1) and the pre-existing
   `spell_detail_sections.spec.js` (4/4). Anything that reads `spec_inventory.json` was exercised by
   the deliberate regeneration. Cost of the gap: an unrelated spec elsewhere in the suite could be
   broken independently of this work — but this track's diff is two new spec files plus one regenerated
   inventory, so the blast radius is the inventory-diffing gates, which were run.
3. **The 30 pre-existing unit failures were not fixed.** They are the `vendor/` + `modelstack.lock`
   class (untracked and absent in this worktree) plus jsdom stylesheet-injection assertions, proved
   independent of this track's diff by a stash experiment. Fixing them would be a different track's
   scope, and touching them here would hide a defect the fleet's other worktrees share.

## Handover notes for the Orchestrator

- **Integration order**: this branch adds only test files + a regenerated inventory; it is
  collision-safe against product-code tracks except for `test/browser_e2e/spec_inventory.json`, which
  any other track that adds a spec will also rewrite. Re-run `node scripts/gen_spec_inventory.js`
  after the final merge and commit the result deliberately.
- **Tracker (out of this Manager's scope)**: BEYOND-26 stays in its current state. Card AC #2's
  "attached" step is the tracker close chain's job —
  `accept.py apply` → `transition_issue(..., 'In Progress')` → `submit_evidence.py apply --role verifier`
  → `close.py apply --to Done --resolution Fixed --evidence-ref <citation>`, citing this file's §2 and
  the three frames. `testedTreeOid` must be the **implementation commit's** tree, not the head tree.
  Nothing was filed and nothing was resolved by this Manager.
- **Re-dispatch warning**: before spawning fresh Builders on the same worktree, re-read
  `prompts/handoff_B-261_20261108T172814Z.md` and `prompts/handoff_B-261_*`'s lease note — the channel
  blocks while a Manager session holds the workspace lease.
