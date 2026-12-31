# Builder unit U1 (B-20-A) — BEYOND-20 P-AC-1..P-AC-4

You are Builder B-20-A in the git worktree `C:/luiscla27/projects/dndbeyond-printenhance-beyond20`.
Manager M-20 owns the track; you implement ONE unit and do NOT commit.

## The sealed contract (do not re-scope it)

Read these two first — they are the sealed rubric, declared before any code:

1. `conductor/tracks/beyond20_success_confirmation/spec.md` §6.2 (P-AC-1..P-AC-4)
2. `conductor/tracks/beyond20_success_confirmation/deliberation/candidate_a_state_tokened_confirmation.md` §"A1"

Then read the code you will change: `js/ai_settings.js` (the `saveBtn` click handler near the end of
`showAiSettingsModal`), `js/ui_theme.js` (the `.be-modal-message` / `.be-modal-message-error` block around
line 1395, the `.be-modal-hint` block around line 1718, and the `body.hc-mode` override blocks around
lines 2425-2500), and the existing suite `test/unit/byok_ai_settings.test.js`.

## What to build

The dialog's confirmation node already exists:

```js
const status = document.createElement("p");
status.className = "be-modal-hint be-ai-status";
status.setAttribute("role", "status");
```

It is styled EXACTLY like the dialog's static help text, and its success copy is the bare `"Saved."`.
That is the certified defect ("No visible success feedback follows a Save action in the settings
dialog"). Fix it, and only it:

1. **State on the node.** Every write to `status` also sets `status.dataset.beSaveState` to
   `"idle" | "success" | "error"`, and toggles the class `be-ai-status-success` (success) /
   `be-ai-status-error` (error), removing the other one. `idle` (the initial render, and the
   Remove-key / Test-connection paths) carries neither state class.
2. **Live-region semantics flip with the state**, following the product's own convention
   (`js/modals.js:619-620`): success keeps `role="status"` + `aria-live="polite"`; error switches to
   `role="alert"` + `aria-live="assertive"`. Set `aria-live` explicitly in both cases.
3. **Copy names the outcome** (P-AC-2): on a successful save, use the record the handler already has
   (`candidate.provider`, `candidate.model`, and whether `rawKey` was written) —
   `Saved — <provider> / <model>. Key stored in this browser only.` when a key was written, and
   `Saved — <provider> / <model>. No key stored.` when it was not. Do NOT read anything new out of
   storage and do not print the key itself.
4. **Failure never reads as success** (P-AC-3): both failure branches of the save handler (key write
   rejected, settings write rejected) set state `error` on `status` too — with the short word the user
   needs (`Not saved — see the message above.`) — so a previous success confirmation can never stay on
   screen. The existing `ctx.setMessage(...)` calls stay exactly as they are: the shell's error line owns
   the detailed reason, `status` owns the state.
5. **Durability** (P-AC-4): do not add a timer. The confirmation must still be there after the
   handler's own `loadSettings().then(render)` re-render — verify that `render()` does not wipe it, and
   make `render()` set state `idle` ONLY when the node is empty (so a fresh open is idle and a
   post-save re-render does not erase the confirmation).
6. **Theme rules** in `js/ui_theme.js`, mirroring the existing error treatment
   (`.be-modal-message-error`):
   - `.be-ai-status-success` → `color: ${TOKENS.goldHi}`, `font-weight: 600`, and a 3px left bar in the
     same ink (`border-left: 3px solid …`, `padding-left: 8px`) — the mirror of the error rule, and the
     same success ink the toast tick already uses (`.be-feedback-success .be-feedback-tick`).
   - `.be-ai-status-error` → same recipe with `TOKENS.ember`.
   - `!important` is used by the neighbouring icon rules where needed; match the local convention and
     keep it minimal.
   - **HC parity is mandatory**: add `body.hc-mode .be-ai-status-success { color: var(--be-hc-gold) !important; }`
     and `body.hc-mode .be-ai-status-error { color: var(--be-hc-ember) !important; }` in the existing
     `body.hc-mode` blocks (the hc-* token families are documented at the top of `ui_theme.js`).
   Use `TOKENS.*` / `var(--be-hc-*)` — NO new hex literals anywhere.

## Tests (RED first — this is not optional)

In `test/unit/byok_ai_settings.test.js`, append cases that FAIL against the current code and pass after
your change. Name them for the ACs. Required coverage:

- P-AC-1: after a successful save, `data-be-save-state === "success"`, the class list contains
  `be-ai-status-success`, `role === "status"`, `aria-live === "polite"`; and a SOURCE assertion that
  `js/ui_theme.js` carries a `.be-ai-status-success` rule with `font-weight: 600` plus the
  `body.hc-mode .be-ai-status-success` override (a `readJs`-style source check, the same way this suite
  already asserts source hygiene).
- P-AC-2: the copy contains provider, model, and `Key stored in this browser only.` for the with-key
  path; and `No key stored.` for the without-key path.
- P-AC-3: with the key write rejecting, and separately with the settings write rejecting,
  `data-be-save-state === "error"`, `be-ai-status-error` present, `role === "alert"`,
  `aria-live === "assertive"`, and the success copy is gone.
- P-AC-4: after `await settle(); await settle();` (the handler's own re-render) the success state and
  copy are STILL there; and a fresh dialog open is `idle` with no stale copy.
- Extend the existing class-vocabulary whitelist case ("a class outside the sheet's vocabulary is raw
  styling") with the two new strings — the whitelist is the guard that keeps raw styling out, so
  add them rather than relaxing the case.

Run and report BOTH of these, with exit codes and counts:

```
npx mocha test/unit/byok_ai_settings.test.js --reporter dot
npx eslint js/ai_settings.js js/ui_theme.js test/unit/byok_ai_settings.test.js
```

## Hard constraints

- Touch ONLY: `js/ai_settings.js`, `js/ui_theme.js`, `test/unit/byok_ai_settings.test.js`.
- Do NOT touch `js/persistence.js` (another Builder owns it right now), `js/modals.js`, or any e2e spec.
- No inline `style` on any node in the dialog body — a live guard asserts the body contains ZERO styled
  elements. No hex/rgba literals in `js/ai_settings.js` at all (also a live guard).
- Do NOT commit, do NOT push, do NOT create branches. Leave the worktree changes in place.
- Do NOT write any MD file in `conductor/`.

## Deliverable

Write `temp/fleet/builder_B-20-A_report.md` (this one file only) with: the RED evidence (the failing
case output before the fix), the GREEN output (command + counts), the exact file:line of each edit, and
any deviation from this prompt with its reason. Then stop.
