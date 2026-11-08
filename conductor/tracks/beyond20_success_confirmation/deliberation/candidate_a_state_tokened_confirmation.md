# Candidate A — state-tokened in-dialog confirmation (ADOPTED)

## What it is

Two halves, both on surfaces the product already owns. **No new module, no new surface concept.**

### A1 — the AI-settings Save confirms with STATE, and names the outcome

`js/ai_settings.js` already writes its outcome into a live region:

```js
// js/ai_settings.js (before)
const status = document.createElement("p");
status.className = "be-modal-hint be-ai-status";
status.setAttribute("role", "status");
...
ctx.clearMessage();
status.textContent = rawKey ? "Saved. Your key is stored in this browser only." : "Saved.";
```

Measured, that node is **typographically identical to the dialog's static help text**: `.be-modal-hint`
is `color: taupe; font-size: 13px` (`js/ui_theme.js:1718-1721`), and the dialog's own promise lines
(`baseHint`, the key-state line) use the same recipe. A confirmation that renders as a hint is,
pixel-for-pixel, indistinguishable from prose that was there before the click — which is exactly what
"no visible success feedback follows a Save action" describes. The route is: give the confirmation
success **semantics**, not more words in the same grey:

- `data-be-save-state="idle|success|error"` on the status node — a machine-readable state (the same
  pattern the layer rows already use: `data-state`, `js/controls.js`), so a spec asserts STATE rather
  than prose.
- `class="be-modal-hint be-ai-status be-ai-status-success"` (+ `…-error`), with two new rules in
  `js/ui_theme.js` that mirror the dialog's existing error treatment (`.be-modal-message-error`,
  `js/ui_theme.js:1400-1406`): success ink = `TOKENS.goldHi` (the theme's "light/highlight" family,
  already used for the success toast tick at `js/ui_theme.js:2046`) at `font-weight: 600` with a 3px
  success bar; error ink = `TOKENS.ember` with the same bar, and BOTH get `body.hc-mode` overrides
  (`--be-hc-gold`, `--be-hc-ember`) because the high-contrast mode is a second reading of the same
  role family, never a subset (`js/ui_theme.js:60-88`).
- The live region flips with the state, using the product's own convention for "this is a failure"
  (`js/modals.js:619-620`): success = `role="status"` + `aria-live="polite"`, error = `role="alert"` +
  `aria-live="assertive"`.
- The copy names the outcome: `Saved — openai / gpt-4o-mini. Key stored in this browser only.` vs
  `Saved — openai / gpt-4o-mini. No key stored.` (provider + model are already in the persisted record
  the handler returns, so nothing new is read from storage).

### A2 — the Save-to-PC download names its artifact

```js
// js/persistence.js:78 (before)
window.showFeedback("Download started!");
```

The filename is computed three lines above and then dropped on the floor. The confirmation names it,
plus the payload size it is actually handing to the browser:
`Download started: ddb-layout-2026-11-07.json (12 KB).` The error path
(`"Download failed — showing the layout data instead."`) is untouched: it already does the right thing.

## Why this candidate won

1. **It is where the judge looked.** The certified sentence names the settings *dialog*; A1 fixes that
   dialog and nothing else.
2. **Geometry decides it, not taste.** A toast cannot confirm a modal save in this product —
   `.be-feedback` sits at `z-index: 800` (`js/ui_theme.js:2006`) while `.be-modal-overlay` sits at
   `z-index: 100000` (`js/print_styles.js:1586-1597`). The toast lane is 99,200 rungs BELOW the
   overlay it would have to appear over. That measurement is what rejects candidate B, independently
   of style preference.
3. **It adds no vocabulary.** `.be-modal-hint`/`.be-ai-status`/`role="status"` already exist; this
   candidate gives them a state, which is the same move BEYOND-19 made for "this is happening"
   (`.be-progress`) and the error path made for "this failed" (`.be-modal-message-error`).
4. **It is falsifiable at the level the finding was made.** The unit contract asserts the STATE
   (`data-be-save-state`, class, role, aria-live) — a mutation to the old bare `textContent` write makes
   the cases red, so the closure cannot silently regress to the exact shape the judge rejected.

## Risks accepted (and their mitigations)

- **Two new class strings inside the dialog.** `test/unit/byok_ai_settings.test.js` pins the dialog's
  class vocabulary to a whitelist ("a class outside the sheet's vocabulary is raw styling"). The two
  new strings are added to that whitelist deliberately — the whitelist is the guard that keeps raw
  styling out, and a whitelisted `be-ai-status-*` state pair is still theme vocabulary, not raw hex.
- **The `status` node is shared with the Test/Remove flows.** Their copy must not start claiming
  success: the state attribute is set by every writer (`idle` on render, `success` only on the save
  handler's success branch, `error` on its failure branches), and the unit cases cover the Remove and
  failure paths as well as the success one.
- **Save-to-PC copy is user-visible copy.** It names the file and the size, both of which are computed
  locally and already true at the moment the message is raised; it does not claim the browser wrote
  the file (the copy says "Download started", which is what `a.click()` does).
