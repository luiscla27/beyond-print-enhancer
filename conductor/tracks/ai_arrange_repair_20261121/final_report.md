# Final report — ai_arrange_repair_20261121 (close-out, 2026-12-01)

**Disposition: CLOSED — instrument REPAIRED and validated as an instrument; calibration gate NOT
CLAIMED MET (AC-1/3/4/5 FAIL, AC-2 PASS).** Commit D stays blocked; parent track
`ai_arrange_improvement_20261103` stays LIVE. This is the honest-unmet fallback the spec
pre-registered ("if the repaired instrument still cannot reconstruct them, the track concludes with
an honest unmet disposition").

## What was owed (owner ruling B, 2026-11-21)

Repair the two defects that made Commit C's calibration verdict unvalidatable — (1) an assignment
layer that was not evidence-sensitive and (2) a control corpus that could not fail — then re-run
the five pre-registered gates on a cold blinded panel.

## What was delivered

1. **Phase 1 (frozen 2026-11-22):** R1–R7 repair anchors + 64-packet repair corpus (22 carried +
   42 repair incl. the empty-evidence and harsh-anchor families that make the control bindable).
2. **Phase 2 (2026-12-01):** cold panel recruited with real-payload receipts
   (`ac1_repair_panel_recon.md`); repair harness `ac1_repair_calibrate.py` carrying 7 measured
   fixes over the C2 snapshot — secrets loading (root cause of 2 of C2's 3 failures), transport
   retry, 64/64 parse assert, EXPECTED-from-corpus, flat-key metrics (root cause of C2's empty
   majority tables), filed-value stripping from anchor prompts, evidence-only arm-E injection
   (C2 leaked sums); freeze v2 (`repair_freeze_hashes_v2.json`) with the vocabulary-drift
   disposition (9f76112, append-only, blob preserved) recorded.
3. **Phases 3–4 (2026-12-01):** full blind run — 6 arms × 5 cold panelists + 6 continuity legs,
   **36/36 legs delivered** (C2: 2/5 cold), all raws + metrics filed (`ac1_repair_raw/`,
   `ac1_repair_results.md`, `ac1_repair_instrument_validation.md`).

## The five gates, measured

| Gate | Result | Headline number |
|---|---|---|
| AC-1 cold reconstruction | **FAIL** | majority composite **74.29** (target ≥90); cells match 4/7; mismatches exactly the three filed-5 cells, panel reads R-tier 3 (code-read) — convergent, not noisy |
| AC-2 control can fail | **PASS** | degraded arm: 36/64-packet disagreements, exact 21<23 (C); flips land in predicted categories |
| AC-3 identical-input spread | **FAIL** | complete legs 1 (<3) — refusals, not transport; spread unmeasurable |
| AC-4 boundary discrimination | **FAIL (narrow)** | spread 1 per packet (pre-registered 0); 4/5 legs reproduce 31/32/33 exactly; 14/15 classifications correct; one adjacent-tier cell on one leg |
| AC-5 anchor validity | **FAIL** | refuse-correct 21/21 holds; exact 23/43 (panel refuses the harsh-3 tier instead of pricing it, 46 refuse-votes; qwen alone 42/43) |

## What the run PROVES (durable findings, usable by the parent track)

- **The instrument now executes**: injection, parsing, metrics, blinding and panel delivery all
  verified working — C2's failure modes are dead with receipts (§0 of the validation doc).
- **The filed grid's three ceiling cells are NOT reconstructible from grid-era code-read evidence**
  under anchors whose 5-tier demands executed receipts — now MEASURED with a working instrument,
  not asserted with a broken one: five independent cold readers converge at the 3-tier with
  unanimous agreement where filed carries 4 (SC-D2.visual_feedback 5/5).
- **The `e9b5410` lift is cold-visible and surgical**: every leg moved exactly the delta's two
  cells and held the five untouched ones (arm B §7) — Commit D's DIRECTION claim survives cold
  review; its landing value still depends on the evidence bar.
- **The degraded control genuinely discriminates** (AC-2 PASS), and honesty moves with degradation
  (F 14 < D 21 exact) — the instrument is not gaming a fixed target.

## What Commit D may and may not claim (hard line)

- **May not** cite AC-1 as met, cite the 91.43 as instrument-validated, or cite any vignette as
  product evidence (hold-out declaration).
- **May** cite: the repaired instrument + freeze chain as the calibration record; the
  definitional-gap measurement (grid prices code-read at 5, anchors price it at 3); the arm-B
  surgical delta visibility.
- The 90-gate becomes derivable only by (a) Commit D's real work — a `run.py score
  --strict-acceptance` derivation over EXECUTED receipts (which the grid-era fixture by design
  lacks), or (b) an owner ruling re-basing AC-1 itself. Both are the parent track's decision, not
  this one's.

## Close-out ledger

- Files (durable): `ac1_repair_program_20261201.md` (pre-registration + §8 outcome),
  `ac1_repair_panel_recon.md`, `ac1_repair_results.md`, `ac1_repair_instrument_validation.md`,
  `ac1_repair_raw/` (31 leg files + `_metrics_computed.json` + `_harness_snapshot.py` +
  `_freeze_hashes_v2.json` + 6 recruitment probes) beside the frozen corpus/anchors.
- Registry: `conductor/tracks.md` row → CLOSED (unmet disposition); parent metadata
  `commit_C_repair` block updated with outcome.
- **Keep-live exception (documented, per the close-out rule):** the track folder is NOT moved to
  `conductor/archive/` — the frozen corpus/anchors paths are cited by-name in the freeze manifest,
  the harness constants and six records; moving them breaks reproducibility of a pinned instrument
  whose digests must stay verifiable at their cited paths. Terminal state is carried by this
  report + the registry row.
- Scratch (retained, cited): `temp/scratch/{repair_raw, repair_metrics.json,
  ac1_repair_calibrate.py, repair_freeze_hashes_v2.json, repair_probe_*.{py,json},
  vocab_frozen_d8082e5.md}`.
- Muse-First cumulative-approach review: recorded (validation §8) — C, C2, REPAIR approaches with
  measured results and the identified next lever (R 3-vs-REFUSE wording tightening), explicitly
  NOT taken inside the run (non-goals).
