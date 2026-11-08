# Candidates B and C — inadmissible on the basis tests (REJECTED)

## §B — "raise the house toast" for the settings-dialog save

The obvious fix, and the one a reviewer would request first: the product already owns a success
vocabulary (`showFeedback(msg, "success")` → `.be-feedback-success` + a gold tick,
`js/modals.js:615-643`, `js/ui_theme.js:2046`). Reuse it for the AI-settings save:

```js
// rejected shape
window.showFeedback("Settings saved", "success");
```

**Rejected — measured, not argued.** In this product a toast raised while a dialog is open is
INVISIBLE. The two stacking bands are:

| surface | rule | z-index |
|---|---|---|
| toast lane | `js/ui_theme.js:2006` (`.be-feedback`) | **800** |
| modal overlay | `js/print_styles.js:1586-1597` (`.be-modal-overlay`) | **100000** |

The overlay is also `position: fixed; top:0; left:0; width:100%; height:100%` with
`background: rgba(0,0,0,0.7)` and a `backdrop-filter: blur(4px)`, so the toast is not merely painted
under it — it is dimmed AND blurred behind a 99,200-rung-lower band. A "fix" that raises a toast from
inside the AI-settings dialog would therefore reproduce the exact finding it was written to close,
while adding a second, redundant confirmation surface for the same event.

**The obvious repair is worse still.** Raising the toast lane above the overlay band (or re-parenting
the toast into the overlay) makes one vocabulary serve two roles: toasts would float over modal
content, and the drain timer would start while the user is still reading the form. BEYOND-19's own
report states the division of labour this would break — the product's vocabulary distinguishes *"this
is happening"* (`.be-progress`) from *"this happened"* (`.be-feedback`); neither is *"this form's own
submit succeeded"*, which is what a modal's status line is for and what `.be-modal-message` +
`.be-modal-message-error` already prove in this same file.

**Recall condition (when §B becomes admissible):** if the toast lane is ever lifted above the modal
band for another reason, or if a modal is changed to render inside a portal that the toast lane
outranks, then re-evaluate. Neither holds at seal time (bands measured 2026-11-07).

## §C — a new persistent "last saved HH:MM" surface in the panel

A durable receipt: after any save, the control panel shows `Last saved 14:32` and keeps it.

**Rejected — it fixes a different class and collides with two live tracks.**

1. **It does not answer the certified sentence.** The judge's finding is that no feedback *follows the
   Save action* in the settings dialog; a panel stamp is not visible from inside that dialog at all
   (the panel is behind the same 100000-band overlay). It would ship green tests and leave the finding
   standable.
2. **Panel real-estate is BEYOND-27's certified class** ("panel real-estate: crowding, icon-only
   controls, title truncation"). Adding a permanent row to the panel to fix a *dialog* finding spends
   another track's budget on this one — the fleet's deliberate one-issue-per-Manager isolation exists
   to stop exactly that (orchestrator deliberation A,
   `conductor/tracks/fleet_delegation_beyond12_28/deliberation/candidate_a_manager_clustering.md`).
3. **Transience is not the defect.** The current confirmation does not vanish (a `textContent` write
   persists until the next action); it is *unreadable as a confirmation*, because it is styled as
   static help text. Adding durability to an unreadable message is the wrong axis.

**Recall condition:** adopt a durable stamp only if a future re-certification (a) still reports missing
save feedback and (b) the sampling shows the dialog's confirmation was READ but rejected as
insufficiently durable. Not observed; not sampled.

## Also rejected while scoring B/C (reduced-scope variants, ledger D1–D3)

- **D1** — flip the Save-to-Browser outcome toast from `info` to `success`.
- **D2** — keep the bare `"Saved."` copy and only recolour the status line.
- **D3** — auto-dismiss the confirmation on a timer.

Each is in `counterfactual_ledger.md` with the measurement that rejects it.
