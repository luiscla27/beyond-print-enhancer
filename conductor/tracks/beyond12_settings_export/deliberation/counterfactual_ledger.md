# Counterfactual ledger — beyond12_settings_export

The cost of each rejection, stated as the damage that would follow, so a later reader can re-open a
verdict on evidence rather than on preference.

## Without B (adopted) — i.e. the A world, "verify only"

A verdict of "AC-3 MET, all customizations exported" would be recorded against a tree in which
`js/persistence.js` cannot carry the `be.ui` record. The concrete loss: a user who sets **High
Contrast** (the Output tray's 5th row, BEYOND-11) and then exports/imports to a new machine gets every
border, shape and filter back and their contrast choice silently reset to the OS default. The
verification record would be green and the feature would be wrong — the failure class this repo calls
out by name ("true when written, never re-measured"). **Cost: criterion 3 is false while the record
says it is true.**

## Without C's rejection — i.e. the extraction world

`js/persistence.js` (1159 lines) splits into a new `js/settings_io.js`. The concrete loss: the
content-script list in `js/background.js` and the browser harness boot in
`test/browser_e2e/_helpers/dom.js` gain a third ordering constraint, and a probe that boots before the
new file resolves fails as a 900-second timeout — indistinguishable, in the log, from a product hang.
Meanwhile the base suite is already **31 failing / 2235 passing** on this worktree, so a new red could
not be attributed to the extraction or to the feature. **Cost: attribution, on a red base, for a
navigation improvement.**

## Without D's rejection — i.e. the `2.0` world

Every settings file already exported by a user becomes a hard refusal
(`version_mismatch` — the validator's equality test, js/persistence.js:789). The concrete loss: the one
artifact whose purpose is to survive a reinstall stops surviving an upgrade. **Cost: existing user
backups, silently, for a one-field addition.**

## Without the deliberation itself — i.e. trusting `inherited_per_ac`

`metadata.json` recorded `deliberation: inherited_per_ac`, asserting a single-issue Manager has one
defensible answer. Checked against the tree, that is false in the way that matters: the product exists,
so the live question is the *scope* contract ("all customizations" — which records count?), and it has
four defensible answers with different backward-compatibility costs. **Cost: an unauditable scope
decision, made silently by whoever touched the file first.**
