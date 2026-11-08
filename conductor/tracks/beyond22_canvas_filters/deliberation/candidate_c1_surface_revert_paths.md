# candidate_c1 — "Undo" = the undo paths this surface actually ships

**Mechanism:** interpret the card's `Apply/Undo` as the pair the surface already implements, and witness
both ends of it:

- **Apply** = a commit. Two doors: the slider's `change` event (`Storage.saveFilter`, js/controls.js
  `createFilterSlider`) and `Tint`'s `Continue` (`saveFilter` for hue/saturate/greyscale). Witnessed by
  reading the store through `readGlobalFiltersProbe` and, for durability, after a page reload.
- **Undo** = a revert. Two doors: dismissing `Tint` (the product's own `revertPickerChanges`, wired to
  an outside click and to re-clicking the button) and the per-row `↺` (restore that row's default).
  Witnessed as "the pre-open state is restored exactly and nothing is written".

**Where naming the committed-change undo a gap comes from:** the panel's `OUTPUT → Undo` control is the
layout undo stack (`js/undo.js`), and its records hold `scanLayout()` snapshots — DOM geometry, not the
`chrome.storage` filter record. So a *committed* non-default filter value has no undo today. That is
recorded as a measured gap with a named follow-up (`BEYOND-22-F1` in `final_report.md`), not asserted
as covered.

**Cost accepted knowingly:** the word "Undo" is doing two jobs in the product (the tray's layout undo
and this surface's revert), so the witness has to say which one it means on every line, and a reader
who expected a filter-history undo will find a follow-up instead of a feature.

**Why this is the answer:** it makes every card word correspond to something a user can do TODAY, and
it names the one gap in the open rather than inventing a control this track's own deliberation A
rejects (a3) or a prefs-in-the-layout-stack change that belongs to BEYOND-23.
