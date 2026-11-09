# candidate_b_history_surface.md — a session undo-history surface in the panel, depth in its header

**Mechanism:** two pieces, both fed by one new read of the stack:

1. `window.undoHistory()` in `js/undo.js` returns the stack NEWEST-FIRST as
   `[{ label, class, at }]` — a projection, deliberately never the records themselves (each record
   holds a whole live layout; nothing outside the stack needs to carry one around).
2. A `History` row in the panel's OUTPUT tray (`js/controls.js`) opens
   `window.showUndoHistory()`, a modal built on the SAME `Modals.__createModal` primitive and the
   SAME `.be-restore-*` row classes `showRestoreSurface` already uses (`js/recovery_ui.js:42-110`),
   so no new shell, no new CSS family, and the two recovery models read as siblings.

The surface states the depth in the first line, lists every entry's FULL label (never clipped), and
— when the depth is 0 — states both facts the judge found missing: that undo history starts fresh
every session, and that whole-layout backups are where the older states live.

## Why this wins

- **It answers all three card sentences with one artifact the user can open.** The depth is visible
  (`3 steps in this session`), the labels are full (`Undo: Move shape "Thornvine Accept…"`), and the
  post-reload state is not an empty box but a sentence that says what happened.
- **It reuses the locked shell.** `__createModal` already supplies `role=dialog`, the accessible
  name, Esc/backdrop cancel and focus handling; the `.be-restore-row` family already supplies the
  two-column row (`what` + `when`) this list needs. A hand-rolled popover would be a second a11y
  surface to keep correct — measured cost in this repo (`test/unit/accessibility/aria_labels.test.js`
  walks every panel button) for zero visual gain.
- **It fails safely.** With no `Modals` (a bare harness) the opener degrades to a `showFeedback`
  sentence, the same fallback `showRestoreSurface` uses (`js/recovery_ui.js:33-40`). With no stack
  it renders the honest empty state instead of throwing.
- **The data cannot drift from the control.** Both the chip (candidate A's surviving half) and the
  list read `undoDepth()`/`undoHistory()` — the same authority — so the panel cannot claim 3 while
  the surface lists 2.

## Cost accepted

One new panel row (the OUTPUT tray grows by one 232px row; the tray already scrolls), and two new
`window.*` seams that `test/unit/dead_exports.test.js` must count (172 -> 174 direct, 171 -> 173
module exports) with the reason annotated at the declaring site.

**Mitigation:** both seams are `live`, not `test-seam` — `js/controls.js` is a real reader of both,
and the reopen-the-surface path is exercised by the BEYOND-23 browser spec, so the re-rot guard has
nothing to waive.
