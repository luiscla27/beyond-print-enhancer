# Decision space — beyond21_print_path_e2e (BEYOND-21: print path e2e)

**Question.** BEYOND-21 is *"print path never exercised e2e (PRINT button, dialog, print output
absent)"* — the product's headline aim has no end-to-end proof. What is the smallest set of changes
that makes the print path **demonstrable by the project's own verification**, and closes the four
absences the judge named, without inventing a second print surface?

**Answer space.** Only affordances and harness instruments the extension OWNS: its own injected
panel (`#be-btn-print`, `.be-ctl-tray-output`), its own injected print rules, its own lifecycle
surfaces (`.be-progress`, `.be-feedback`), and the browser's own print pipeline driven through CDP.
Anything the website (`dndbeyond.com`) renders is not ours and cannot be certified as ours — that
was the correction the parent certification was re-run to make.

**Granularity (inherited).** `metadata.json` → `deliberation: inherited_per_ac` — this Manager takes
the Orchestrator's deliberation-B verdict (per-AC Builder units, Manager-authorized splits for
oversized ACs). That verdict is not re-litigated here; what IS deliberated below is the per-AC
technical option set for the two BEYOND-21 ACs.

**Basis — the judge's verbatim findings (sealed record, `temp/scratch/yt_specs/spec_21_*.json`,
`conductor/archive/e2e_goalgrounded_recert_20261101/`):**

- **(i) THE BUTTON IS NEVER PRESSED** — *"The **PRINT button is not exercised**, so its actual
  behavior is not demonstrated."* (feature_06 print-styles bundle)
- **(ii) NOTHING OPENS** — *"the **PRINT** button is not visibly activated, no print settings dialog
  opens, and no print output or print-specific state appears before the video ends."*
- **(iii) NO OUTPUT IS EVER MEASURED** — *"The central claimed capability—**canvas/print filter
  behavior reaching paper**—is not demonstrated at all."* (feature_14)
- **(iv) NO LIFECYCLE FEEDBACK** — *"No loading/transition state for printing"*, *"No print success,
  completion, or error feedback is shown."*

**Basis tie — what the repository can already say, measured in this worktree (not inferred):**

| Fact | Measurement |
|---|---|
| browser_e2e corpus size | `ls test/browser_e2e/*.spec.js \| wc -l` → **88** specs |
| env-gated (skipped in the default corpus) | `grep -l 'process.env.*=== "1"' test/browser_e2e/*.spec.js \| wc -l` → **15** |
| specs that ever click the shipped Print control | **1** — `print_settings_verify.spec.js`, and it is gated (`PRINT_SHOTS=1`); its Print assertion is only "no `.be-modal-overlay` appeared" |
| specs that ever produce a printed page | **3** — `print_output_audit`, `print_filter_identity_probe`, `affordance_drag_hover_shadows`; **all three gated**, so the guard corpus measures the printed page **0** times |
| completion feedback after a print | `sed -n '209,244p' js/controls.js \| grep -c showFeedback` → **0** |
| the in-flight marker is already print-hidden | `grep -c be-progress js/ui_theme.js js/print_styles.js` → **4** and **2** |

So absences (i) and (iii) are *harness* facts (nobody presses the button; nobody measures the page in
the gate), absence (iv) is a *product* fact (no completion signal exists), and absence (ii) is split:
the settings surface exists but is only asserted behind a gate.

## Candidates

### A — `candidate_a_gated_audit_only` (reuse the existing gated print audit)

Declare BEYOND-21 already covered by `test/browser_e2e/print_output_audit.spec.js` (a real PDF,
measured page by page), add nothing, and attach that suite's `measurements.json` as closure evidence.

### B — `candidate_b_always_on_print_path_spec` (press the real button, then measure the paper)

One new **ungated** spec that walks the path in the order a user walks it, on the live injected UI:
press `#be-btn-print` in the extension's own isolated world (asserted exactly once, with the
in-flight marker already mounted at call time, and no dialog in front of it) → open the print
settings surface and read it → observe the print pipeline's own `beforeprint` → take the printed
page for THAT session through CDP `Page.printToPDF` and measure it with the repo's pdf.js
instruments (page boxes, per-page text operators/characters, images, paths) → observe the
print-media layout state → deliver the browser's `afterprint` and assert the lifecycle completes.

### C — `candidate_c_in_extension_print_preview` (the card's recommendation (b))

Ship an in-extension "print preview" surface — an in-product modal that renders the sheet as it will
print — so the preview itself is demonstrable on camera.

### D — `candidate_d_product_brief_correction` (the card's escape hatch)

Document that the printed page cannot be verified by this project's e2e harness at all, and close
BEYOND-21 as over-stated scope.

### E — `candidate_e_button_state_only`

Assert only the *button*, not the paper: click `#be-btn-print` from the main world, assert the
marker appears and no modal opened. No PDF, no page measurement.

## The second axis — what the completion signal may CLAIM

The lifecycle half of (iv) needs a copy decision, and it is not cosmetic: the only event the browser
gives us is `afterprint`, which fires whether the user printed **or cancelled**.

| Option | Claim it makes | Notes |
|---|---|---|
| E1 "Sheet sent to printer" / "Printed successfully" | success | a lie on Cancel — `beforeprint`/`afterprint` fire for the preview too |
| E2 "Print session finished" (neutral) | the dialog closed | true in both cases; type `info`, no ✓ tick |
| E3 say nothing (status quo since BEYOND-19 AC-3) | — | the marker is cleared silently; absence (iv)'s completion half stays open |
