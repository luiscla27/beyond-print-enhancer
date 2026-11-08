# Evaluation matrix — beyond25_upload_lifecycle (M-25: upload lifecycle states)

Standalone extraction of the matrix in `candidates.md` (the six decision points contested **for this
issue**). Every "measured" cell is a command in the worktree on 2026-11-08, baseline ref `a47f87a`,
branch `beyond25_upload_lifecycle`; the numbers are reproduced in each candidate file.

| Dimension \ Candidate | A (scope) | B (location) | C (cancel semantics) | D (vehicles) | E (delegation) | F (observability) |
|---|---|---|---|---|---|---|
| Traces to the card verbatim (*file-selection, placed, cancel-after-upload*) | 3 states named 1:1 | n/a (pure placement) | names the third state exactly | a count per named state | preserves the log contract the brief pins | observes all 3, incl. the post-close one |
| Measured, not inferred | DOM state + state log | n/a | library length before/after | command + count in two vehicles | command + count per JSONL row | attribute + snapshot getter |
| Fails safely | states are additive; no shipped contract changes | smallest diff surface in the file that already owns the panel | keeps both shipped C-1 contracts green (6 unit + 5 e2e cases) | e2e can actually fail on real-UI absence | no fabricated spawn evidence | no new `window.*`; one annotated member |
| Reuses repo precedent | picker UX track B-1/B-2/B-3 | `custom_upload_templates_ux_20260909` C-1 | modal Cancel contract (library-only) | `custom_shapes_upload.spec.js` + `custom_upload_flow.test.js` | fleet `fleet_progress.jsonl` contract | 7 `aria-live` / 9 `role="status"` sites; `debt_*` annotation convention |
| Cost measured | one panel block | one file (`js/shape_picker.js`), no `js/background.js` edit | +1 storage seam (`deleteCustomShape`) | unit ~1 s, e2e ~3 min per spec (measured) | 0 spawn instruments in the tree (measured) | +1 namespace member (audit-visible) |
| Fleet integration risk | additive | lowest — the file no sibling track needs exclusively | low — additive storage seam next to `deleteCustomBorder` | +1 spec file (serialized, self-contained) | n/a | low — one member, `js/background.js` untouched |

## Per-candidate options and verdicts

| Candidate | Adopted | Rivals rejected (cost) |
|---|---|---|
| A | **A2** visible+testable state machine in the Custom tab upload panel (`idle → selecting → processing → uploaded → placed \| cancelled \| error`) | A1 evidence-only closure (closes the card by inference — the exact thing the fleet forbids); A3 full upload manager/queue (no vehicle in scope, a % bar over a sub-200 ms local `FileReader` is theatre) |
| B | **B2** module-scoped in `js/shape_picker.js` beside `_uploadInFlight` | B1 new `js/upload_lifecycle.js` (must edit `js/background.js`'s injected list + the debt harness + the dead-export tripod — the one file almost every sibling track wants, for zero behavioural gain); B3 DOM-only ad-hoc attribute (illegal transitions become silently representable) |
| C | **C1** modal Cancel stays library-only; a distinct *Cancel upload* discards the staged shape (library + layout mirror) and reverts the selection | C2 modal Cancel deletes the upload (breaks 6 unit + 5 e2e cases and an intentional contract; data loss on a back-out gesture); C3 in-flight cancel only (races a sub-200 ms reader → the third state stays undemonstrable); C4 defer the save to placement (reverses C-1 on this card's authority alone) |
| D | **D1** jsdom unit for the machine + Playwright e2e for the witnessed states + the standing guard suite | D2 unit only (machine, not demonstration); D3 e2e only (no honest vehicle for refused edges; 3 min/edit over a 398-case suite); D4 pixel diff of a text node (a weaker copy of the same claim) |
| E | **E2** per-AC in-session units, one JSONL line per unit, `AC-3`/`AC-4` recorded `adapted` | E1 spawn real external Builders (no committed spawn instrument; binary not on PATH; the fleet's own record classes it operator-gated → an irreversible default a Manager must not take silently); E3 one Builder for the issue (a YELLOW handoff could name no AC → the log stops being resumable) |
| F | **F1** `data-upload-state` on a `role="status"`/`aria-live="polite"` region **plus** one annotated `ShapePicker.uploadLifecycle()` snapshot getter | F2 DOM only (`placed` happens as the overlay is removed → unobservable); F3 module variable only (the pre-change world the card complains about); F4 log/console only (invisible to a user, and a log surface with no product reader) |

Verdicts: **6/6 ADOPTED** — A2, B2, C1, D1, E2, F1.

## Seal

Deliberated and sealed 2026-11-08 in this directory. The six candidate files carry the probes, the
rivals and the rejection cost; this matrix and `counterfactual_ledger.md` are its extraction and its
price list. `plan.md` boxes flip only where the named command ran.
