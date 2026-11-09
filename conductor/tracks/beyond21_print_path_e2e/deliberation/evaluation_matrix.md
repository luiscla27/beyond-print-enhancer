# Evaluation matrix — beyond21_print_path_e2e

Two axes, judged separately and then combined: **the closure option** (A–E, how the absences get
demonstrated) and **the completion copy** (E1–E3, what the new signal is allowed to claim).

## Axis 1 — closure option

| Option | (i) presses the SHIPPED button | (ii) dialog + print-specific state | (iii) measures the PAPER | (iv) lifecycle complete | runs in the DEFAULT guard corpus | new product surface invented |
|---|---|---|---|---|---|---|
| **A** gated audit only | NO — `page.pdf()` is called directly, the control is never clicked | settings surface untouched | YES | NO — marker only, cleared by nothing | NO — `PRINT_AUDIT=1` | none |
| **B** always-on print-path spec | YES — `#be-btn-print`, isolated world, call counted | YES — settings surface read; print-media layout measured | YES — pdf.js, per page | YES — marker at call time + completion on `afterprint` | **YES** (ungated) | none (reuses `.be-progress`, `.be-feedback`) |
| **C** in-extension print preview | YES (the preview button would be pressed, not Print) | adds a preview dialog | YES, if it also printed | YES | YES | **a second preview surface the browser already owns** |
| **D** brief correction | NO | NO | NO | NO | n/a | none (but the claim would be FALSE — see below) |
| **E** button state only | YES | settings untouched | **NO** | NO | YES | none |

**verdict candidate_a_gated_audit_only:** **REJECTED as the closure**. It is the strongest *existing*
instrument in the repo and this track keeps it (B reuses its pdf.js helpers unchanged), but it fails
(i) and (iv) by construction and it does not run in the gate, so the absence it was written to catch
reappears the moment nobody sets the env var. Measured basis: `grep -rln 'page.pdf(' test/browser_e2e/*.spec.js`
→ 3 files, all gated; the button is clicked in exactly 1 file, gated.

**verdict candidate_b_always_on_print_path_spec:** **ADOPTED.** It is the only candidate that closes
all four named absences with zero new product surface, and the only one whose evidence is the paper
itself, taken for the same session in which the SHIPPED control was pressed. Its instruments already
exist and are already trusted in this repo (`_helpers/pdf.js`, `_helpers/dom.js`), and the one harness
unknown — can a spec reach the extension's own isolated world to count `window.print()` calls? — was
measured before adoption, not assumed:
`chrome.scripting.executeScript({func})` returns `typeof window.showProgress === "function"`
(i.e. the SAME world as the injected content script), and with the counter installed a click on the
shipped control reported `calls: 1, progressAtCall: 1, modal: false`.

**verdict candidate_c_in_extension_print_preview:** **REJECTED for this card, with a recall
condition.** The card itself offers it as option (b), and it is a real product idea — but it is a
*new surface that duplicates the browser's own print preview*, which is exactly the friction AC-2 of
`first_run_and_panel_20260911` forbids ("nothing may sit in front of the print dialog"). Shipping a
preview to prove printability would also prove nothing about the thing the judge asked for — the
bytes a printer receives. **Recall condition:** a design ruling that the product owns the preview
(e.g. a customer-facing "preview before you send to a print shop" flow, which needs page flips and
per-page composition rather than a browser preview).

**verdict candidate_d_product_brief_correction:** **REJECTED — falsified by measurement, not by
opinion.** The correction would assert the print path cannot be verified by this harness. Measured in
this worktree: `page.pdf()` produced **8,878,039 bytes** in **2,936 ms** from the booted extension
page, and the shipped control's real `window.print()` fired the browser's own `beforeprint` (blocking
time **1 ms** — it does not hang the harness). A harness that can produce and measure the printer's
input cannot honestly claim the print path is unverifiable. Recorded rather than deleted, because the
NEXT judge bundle may again report "no print output visible in the video" — that is a *video*
limitation, not a product or harness one, and the answer to it is a rendered-page artifact
(`vendor/docs/print-output-audit-20260911/pages/page-0N.png`), not a brief correction.

**verdict candidate_e_button_state_only:** **REJECTED.** It would pass (i) and cost the least, but
(iii) is the judge's CENTRAL finding ("behavior reaching paper is not demonstrated at all") and a
marker node is not paper. This is the shape of a green gate that certifies nothing.

## Axis 2 — completion copy

| Option | truthful on Cancel | truthful on Print | tells the user the flow finished | verdict |
|---|---|---|---|---|
| **E1** "Printed successfully" / "Sheet sent to printer" | NO | yes | yes | **REJECTED** — `beforeprint`/`afterprint` fire for the preview as well as the print, so Cancel would produce a success toast. A success claim the browser cannot substantiate is worse than silence. |
| **E2** "Print session finished" (neutral, `info`) | yes | yes | yes | **ADOPTED** — it reports the only fact we have (the browser's own `afterprint`), keeps the ✓ tick off the toast so nothing reads as a success claim, and closes absence (iv)'s completion half. |
| **E3** silence (status quo) | n/a | n/a | NO | **REJECTED** — this is the measured gap: `grep -c showFeedback` inside the Print action = 0. |

## Combination adopted

**B + E2**, gated by the repo's existing suite-green rules, with the print path added to the default
corpus so the absence cannot silently return. Every claim in `verification.md` is a command and a
count from a run in this worktree.
