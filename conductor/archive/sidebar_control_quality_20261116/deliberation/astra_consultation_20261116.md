# Codex Astra consultation — sidebar_control_quality 83.33 → ≥ 90 (2026-11-16)

**Why this consultation exists:** the user directive for the follow-on track was "Have codex Astra
on high to tell you what to-do". Astra = the codex lane's `gpt-6-astra` (catalogue-verified in
`vendor/osd/codex_lane.yaml`), effort `high`, invoked read-only: `codex exec --json --sandbox
read-only -c approval_policy=never -c model_reasoning_effort=high -m gpt-6-astra`, prompt on
stdin. Raw stream: `temp/scratch/astra_run1.jsonl` (thread 01a1e51e-2ed5-71e2-8255-80c60d28f40e;
events: thread.started, turn.started, 3× item.completed, turn.completed; exit 0).

**Brief given:** the six mapped cells (B1.click=4, B1.visual=5, B2.click=3 [worst; B2 accessibility
also 2], B3.time=5, H1.click=4, I2.click=4), the delivered-but-insufficient A+B mechanisms, the
voided approaches (fabricated evidence; grouping alone; disclosure alone), the residual gap
wording ("slider precision, color picker affordance, filter reset clarity"), and the demand that
every proposed movement carry a measurement probe.

**Lane receipt:** exit 0; `thread.started` thread id `01a1e51e-2ed5-71e2-8255-80c60d28f40e`;
`turn.completed` usage `input_tokens 69443` (cached 54528), `output_tokens 2302`
(reasoning 559) — reported by the client, not estimated. The client warned once that a local file
read was blocked by its read-only execution policy (`Get-Content vendor/AGENTS.md` rejected), which
is why Astra's integration surfaces are explicitly proposals.

## Astra's answer (verbatim disposition of each mechanism)

1. **Exact font-size entry paired with a live slider** (targets SC-B2.click 3→4, potentially 5).
   Astra's own caveat: "if the current control already reaches that value in one operation, this
   proposal has no demonstrated click advantage." → **ADOPT as primary candidate; conditional on
   the B2 probe showing repeated slider corrections today.**
2. **Bulk visibility actions with explicit scope** ("Hide matching" / "Show matching" / "Only show
   matching" + labelled filter reset; targets SC-I2.click 4→5, maybe B1). Astra's caveat: "an
   invented bulk task cannot establish movement in an unchanged I2 scenario" — I2 must already
   contain repeated section operations. → **ADOPT as primary candidate; conditional on the I2
   probe.**
3. **Direct section-visibility toggle on the sheet** (targets SC-B1.click 4→5). → **ADOPT as the
   named substitute** ("Otherwise substitute direct section toggling with measured B1.click +1").
4. **Persistent print-layout feedback during adjustments** (targets SC-H1.click 4→5, medium-large
   effort, preview/output divergence risk). → **DEFER** — highest effort, highest divergence risk;
   only if mechanisms 1–3 under-deliver.
5. **Remember explicit choices** (persistence; cold-start gets no credit). → **HOLD** — score value
   conditional on scenarios exercising returning sessions; re-probe before crediting.
6. **Paper/margin presets + linked margins** → **REJECT for this criterion**: Astra itself says
   "zero direct criterion headroom" (B3.time already 5). Recorded so it is not re-proposed.
   **Lower priority, also rejected here:** keyboard shortcuts (focus/navigation trade-off, measure
   both), drag-vs-numeric (needs precision comparison), double-click/double-toggle (two
   activations — not a one-click shortcut), color-picker affordance (no mapped scenario exercises
   it).

## Astra's arithmetic correction — VERIFIED against the matrix

Astra corrected the brief's own arithmetic: "27/30 is exactly 90, so two additional cell points
suffice." Recomputed from the matrix formula (`criterion_rating = clamp(mean(mapped)*20 -
gate_caps - severity_penalties)`): baseline 25/30 = 83.33; **B2.click 3→4 + one click cell 4→5 =
27/30 = 90.0**; B2.click 3→5 alone = 27/30 = 90.0; all four click cells →5 = 30/30 = 100. The
brief's "96.67 for all four" was wrong (it is 100). Gates stand at 1.0/true/true so no gate cap
applies; severity 0. **The track's honest target is therefore exactly 27/30, and AC-1's
acceptance probe must re-measure all six cells (regression guard) plus the three gates.**

## Astra's measurement contract (adopted verbatim as the track's evidence rule)

"Retain the existing scenario goals and rubric thresholds; scores such as '4' are not raw click
counts. Compare baseline and candidate with identical sheet fixtures, settings, viewport and
starting tray state. Retain task recordings, raw action traces, final-state assertions, errors
and timing. Count disclosure, selection, correction and confirmation actions; report keyboard
input and dragging separately. Re-run all six cells to detect regressions before recomputing the
criterion."

## Astra's named biggest risk (the trap this repo already fell into twice)

"Converting an expected mechanism into a score increase without demonstrating that the unchanged
scenario crosses the existing rubric threshold — especially by excluding setup actions, counting
only pointer clicks, or choosing a new task that favours the implementation." → This is exactly
the fabrication pattern voided on this repo on 2026-11-15/16; the new track's AC-1 probe is
therefore wired to the unchanged scenario definitions and the run.py receipt, never to a claimed
number.

## Challenge note (per the standing challenge mechanism)

Astra was not asked to score anything and did not; every mechanism above is a hypothesis it
explicitly flagged as "pending the rubric's thresholds" and "proposed integration points, not
verified symbols" (its local file reads were blocked by the lane's read-only execution policy —
it never saw js/controls.js). Its two conditional adoptions (1 and 2) are falsifiable by the
B2/I2 baseline probes, which the track's Phase 1 must run BEFORE building anything. Nothing in
this record treats Astra's word as evidence; the only admissible evidence is a run.py receipt
over a scenario grid produced by a real probe.
