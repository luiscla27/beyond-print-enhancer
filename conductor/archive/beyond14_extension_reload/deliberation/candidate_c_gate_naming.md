# Candidate C — Gate naming: make G-PERSIST selectable (ADOPTED, bounded)

## What it is

Rename exactly four case titles in `test/browser_e2e/byok_settings_persistence_types.spec.js` so each
carries the card's gate name, e.g.

```
it("a custom shape survives a reload — … (G-PERSIST, real reload)", …)
```

No assertion, no helper, no lifecycle, no `beforeEach` changes. **Four** titles are touched — the four
type cases. The fifth case (undo stack 0-deep + boot-restore announcement) is the card's criterion 3, not
a G-PERSIST case, so it deliberately keeps its own wording and gains no marker.

## Why it is adopted

- **It converts AC-4 from an inference into a command.** The card's fourth criterion is "Gate G-PERSIST
  passes for all customization types". Today that gate has no name in this file, so the only way to
  invoke it is "run this whole file", and any reviewer has to *read* the titles to believe the four
  types are covered. After the rename,
  `npx mocha test/browser_e2e/byok_settings_persistence_types.spec.js --grep "G-PERSIST" --timeout 900000`
  selects exactly those four cases and its pass count **is** the gate result.
- **The cost is a string edit.** `test/browser_e2e/spec_inventory.json:65-67` records per-file counts
  (`"tests": 5`), never titles, and the per-file npm-alias roster guard counts aliases pinned at 44
  (`test/unit/e2e_plumbing_guard.test.js:196`) — neither is touched by a title rename. Nothing in
  `test/unit/` or `scripts/` matches on these title strings (grep over `test/`, `scripts/`,
  `conductor/` returns only the spec itself plus historical archive prose).
- **It is the repo's own convention.** The gate vocabulary already lives in case titles elsewhere —
  `test/browser_e2e/layer_print_visibility.spec.js:335` ("… (G-PERSIST)"), `:695` ("… (G-PERSIST, real
  reload)"), `test/browser_e2e/settings_export_import.spec.js:463` ("G-PERSIST: export → mutate →
  import restores the exported values"). This candidate makes BEYOND-14 speak the same dialect.

## Recorded weaknesses

- **It does not add coverage**, and it must not be sold as if it does. The four cases already assert the
  reload round-trip; the rename only makes the gate addressable.
- **Title strings are documentation.** A future reader may over-read `(G-PERSIST)` as "this is the only
  G-PERSIST coverage in the suite". Mitigation: the marker is applied only where the case genuinely
  asserts the persisted record **across a reload**, which is the gate's meaning everywhere else.
- **It is a code-shaped change by a Manager**, which this track's non-goals forbid doing directly. It is
  therefore executed as a **Builder unit** (`fleet_progress.jsonl` records it as unit `AC-4b`), and the
  Manager only measures the result.

## Verdict

**ADOPTED, bounded** — one Builder unit, five title strings, verified by a whole-file run and then by a
`--grep "G-PERSIST"` run.
