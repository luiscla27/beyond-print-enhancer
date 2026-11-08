# Candidate B — Literal AC-1 merge (REJECTED)

## What it would be

Move the five cases of `test/browser_e2e/byok_settings_persistence_types.spec.js` into
`test/browser_e2e/byok_settings_persistence.spec.js`, delete the sibling file, regenerate
`test/browser_e2e/spec_inventory.json` (`scripts/gen_spec_inventory.js`), and re-run the merged file.

It is the only candidate that satisfies the card's AC-1 **literally**: "E2E test
`byok_settings_persistence.spec.js` extended to cover: custom shapes, border selections, layer
visibility states, template selections".

## Why it is rejected (measured)

1. **Page-lifecycle premise mismatch.** The credential spec is a *shared-page, ordered, stateful*
   suite — one `page` is booted in `before` (`byok_settings_persistence.spec.js:41-49`) and all six
   cases mutate it in sequence. The type cases are *page-per-case*
   (`byok_settings_persistence_types.spec.js:76-113`, `:119-149`, `:154-196`, `:201-236`, `:241-315`).
   Dropping page-per-case cases into a shared-page file is not a move; it is a lifecycle rewrite of
   whichever side gives ground.
2. **The merge re-creates a race the repo already measured and fixed.** The undo/toast case arms a
   `page.waitForFunction` observer **before** the content script boots, precisely because a post-inject
   poll loses the 3 s toast dwell: file:`test/browser_e2e/byok_settings_persistence_types.spec.js:262-289`
   records it "MEASURED 2026-10-26 both ways — this case passes alone … and failed in the full-file run
   with `toasts: []`". In the merged file that observer runs after the credential cases have left
   `Key removed.` / `Saved.` toasts on the same context — the exact stale-toast class of failure.
3. **The rewrite buys nothing measurable.** Both files are collected by the same recursive glob
   (`package.json` `test:e2e`), both boot the worktree extension
   (`byok_settings_persistence.spec.js:49`, `byok_settings_persistence_types.spec.js:58`), and both cost
   the same ~30-60 s per reload case. The only delta is filename fidelity.
4. **Collision exposure.** `byok_settings_persistence.spec.js` is file BEYOND-23 (undo stack) and
   BEYOND-15 (layer reorder) Managers are most likely to amend for their own cards; a merge puts this
   Manager's 250 moved lines into their collision path during Phase-5 sequential integration. The
   adopted Candidate C put zero lines there.

## Rejection cost (what is given up)

The card's AC-1 keeps its literal defect: the file named in the card is not the file that holds the
four cases. The mitigation is not rhetoric — `verification.md` states it as a deviation with the
evidence that the *content* of AC-1 is met, and the recall condition below says exactly what would
overturn this verdict.

## Verdict

**REJECTED** — recall condition in `counterfactual_ledger.md` C1.
