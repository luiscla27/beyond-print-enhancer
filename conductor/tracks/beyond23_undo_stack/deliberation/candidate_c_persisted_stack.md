# candidate_c_persisted_stack.md — serialize the undo stack so the depth survives a reload

**Mechanism:** write `undoStack` (labels + `before` layouts) to `chrome.storage.local` on every push
and rehydrate it at boot, so after a reload `undoDepth()` is non-zero and Ctrl+Z keeps walking the
pre-reload history.

**Decision-bearing difference:** it makes the depth TRUE across reloads instead of merely VISIBLE.
That is the reading of "the undo stack is zero-deep after reload" that treats zero as the defect.

## Why it is rejected

1. **It reverses a ratified decision, not an oversight.** `js/undo.js:98-99` records O-2: the stack is
   session-scoped *deliberately*, and `js/controls.js:1003-1008` + `js/recovery_ui.js:68-71` already
   spend real estate telling the user that undo is session-scoped and that whole-layout backups are
   the thing that survives a reload. BEYOND-23's own framing is "the undo-history
   **information-design** class"; its remedy list is a count/history affordance, tooltips and toast
   behaviour. Persistence is a different issue (BEYOND-14 owns reload persistence of customizations)
   and re-deciding O-2 here would silently contradict a shipped sentence in two surfaces.
2. **The records are whole live layouts and are not safe to replay against a foreign DOM.** Each
   entry is `captureLiveLayout()`'s scan output; `applyLayout` matches section ids that the re-scanned
   sheet may no longer carry (a different character sheet, a deleted clone, a renamed container). A
   restore that silently no-ops on half of its ids is worse than an honest "nothing to undo", and the
   failure mode is invisible — exactly the class the destructive gate exists to prevent.
3. **Cost is unbounded relative to benefit.** 25 records x a full layout each, per origin, in
   `chrome.storage.local`, on a path that already competes with the 3-deep backup FIFO
   (`MAX_BACKUPS`, `js/persistence.js`) for the same quota. The measurable benefit is a non-zero count.
4. **It cannot be verified cheaply.** The closure evidence would have to prove a post-reload undo
   actually restores a pre-reload layout, on the real host, across a `background.js` re-injection —
   the most expensive spec in the inventory, for a defect the card filed as information design.

## The honest half it keeps

The reload case is not ignored, it is ANSWERED: candidate B's surface, at depth 0, states that undo
history begins fresh every session and points at Restore backup for the older states. The user who
reloads learns the truth in one click instead of being told nothing — which is precisely what the
judge recorded as NOT-VISIBLE.
