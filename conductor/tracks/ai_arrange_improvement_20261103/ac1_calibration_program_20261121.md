# Commit C — AC-1 instrument calibration: corpus, harness design, and freeze record

**Status**: EXECUTED 2026-11-21 — outcome recorded in `ac1_calibration_results.md` +
`ac1_instrument_validation.md` (**NOT VALIDATED**; Commit D blocked). Commissioned by
`owner_ruling_F2_F3_20261121.md` (F3 =
option (b), calibrate the assignment layer); the procedure this file follows is
`ac1_interpretation_and_measurement_protocol.md` §6 items 1–5, in order.
**Author**: agent session (this track's executing session), 2026-11-21.
**Scope**: the `ai_arrange` criterion's seven mapped cells ONLY. Nothing here changes a cell
value, the mapping, a gate, a penalty, the threshold, or `run.py`'s arithmetic. This file is
the *design + freeze* record; the corpus and the run outputs live beside it as listed in §6.

---

## 0. What calibration must establish (the acceptance contract for Commit C itself)

The owner ruling's met-claim condition: *a validated instrument's support AND a clearing
output*. This file + the run outputs are the "validated instrument" half. Concretely, the
calibration must demonstrate, with N ≥ 3 independent blinded cold scorers:

1. **Cold-reconstruction (protocol §6.1)**: on identical input (the 2026-11-18 pass-A fixture:
   grid-era product state, no delta), independent scorers reconstruct the SAME seven cell
   values the grid carries — and the measured inter-scorer spread REPLACES the two-provider
   85.71-vs-91.43 figure with a measured bound (Astra's correction, adopted: 94.29 was a
   different input, so the identical-input spread is the pass-A pair only).
2. **Anchor validity (§6.2)**: scorers working from the Commit B anchors (A1–A7) + receipts
   reproduce the filed cell values per cell, with per-cell exact/adjacent agreement measured
   and EVERY disagreement logged (not smoothed).
3. **Boundary discrimination (§6.3)**: on held-out vignettes constructed to sit ON the 4-vs-5
   discriminator of each anchor, the instrument classifies consistently — the number that
   matters is agreement at the adjacent-rating boundary, not on easy cells.
4. **Degraded-case control (§6.4)**: a rubric variant that always awards 5 must score WORSE
   on the calibration metric than the real anchors (agreement-on-easy-cases proves little).
5. **Freeze (§6.5)**: the instrument (anchors + vocabulary + runner checks) is versioned and
   frozen BEFORE the Commit D real-grid derivation; the freeze hash is recorded here.

## 1. Panel: who the cold scorers are, and why these (freshness audit)

The 2026-11-18 re-score used DeepSeek V4 Flash (`SECONDARY_DEEPSEEK_API_KEY` → api.b.ai) and
OpenRouter `openai/gpt-4o-mini`. The author session's own model is `deepseek-v4-flash`
(via the local relay). For a COLD panel, any channel whose model family or instance was
already a 11-18 scorer is excluded from the spread measurement (continuity legs are allowed
but reported separately, never pooled).

Chosen panel (N=4 primary; each verified reachable from this shell by an actual chat
completion before the run — probe receipts in `ac1_calibration_panel_recon.md`):

| Label | Channel | Model | Why fresh |
|---|---|---|---|
| `gemini` | generativelanguage.googleapis.com/v1beta/openai (council transport pattern) | `gemini-3.8-flash` | Different vendor + family from every 11-18 leg and from the author seat. |
| `minimax` | api.minimax.io/v1/text/chatcompletion_v2 | `MiniMax-M3.1-Flash` | Different vendor + family; the e2e_feature_inventory precedent's channel. |
| `mistral` | openrouter.ai | `mistralai/mistral-medium-3-5` | Different family from gpt-4o-mini (the 11-18 OpenRouter leg). |
| `llama` | openrouter.ai | `meta-llama/llama-4-maverick` | Fourth distinct family; gives N=4 for a real spread. |

Excluded as NOT fresh: any deepseek model (11-18 primary + author seat), any gpt-4o/gpt-4.1
instance on OpenRouter (11-18 cross-check leg). Continuity legs (deepseek via api.b.ai,
openai/gpt-4o-mini via OpenRouter) run AFTER the panel for comparability with the 11-18
figure and are never pooled into the N≥3 spread.

Muse is barred (supervisor of this loop — cannot grade its own loop's cells; the 2026-10-29
score_run and the 2026-11-18 category-error finding both came from Muse). Gemini direct keys
(PAID/FREE_TIER) are present in env but 401 outside the council transport's exact header
shape; the panel leg uses the verified-working transport shape.

## 2. Blinding design (what each scorer sees and never sees)

Every leg is blinded to: the carried cell values, the 88.57 baseline, the 91.43 result, the
90 threshold, which cell the author lifted, the panel's other legs, and the calibration's
expected answers. Each scorer receives ONLY:

- The dimension definitions (matrix.json, verbatim).
- The scenario acceptance criteria — from the RECONCILED vocabulary (the scored grid's own
  words, ID-keyed; the drifted matrix.json names are never shown).
- The product-state facts. Two fixture generations, identical for all scorers:
  - **Fixture A (grid-era)**: the product state as the 2026-10-26/27 grid scorer saw it
    (reachable at `ab340d8`), INCLUDING the two measured grid-era defects on the SC-J2
    429 path (retryable=false → no Retry button; readRetryAfter's Headers-object bug → no
    countdown label). This is the 11-18 pass-A input, re-issued verbatim so the spread is
    measured on IDENTICAL input.
  - **Fixture B (post-delta)**: Fixture A + the `e9b5410` delta only (429 retryable; Retry-
    After reader handles real Headers; the seven Chromium cases named as receipts).
- For the anchor-validity legs (§3 below): the Commit B anchors A1–A7, also blinded.

Strict JSON output enforced; a leg that fails to parse or errors is recorded as FAILED
(protocol §3: failed legs are filed, never dropped, never guessed).

## 3. Corpus (built and versioned in this folder — protocol §6.2/§6.3)

Two parts, both constructed BEFORE any scorer sees them, both held out from the real grid
(no constructed vignette contributes to any filed cell value):

**Part 1 — anchor corpus (per-cell vignettes).** For each of the seven mapped cells, three
constructed evidence packets exercising its anchor:
- a CLEAR-CUT packet (evidence at the anchor's stated level for the filed value);
- a BOUNDARY packet sitting exactly on the anchor's adjacent-rating discriminator (e.g. A1:
  code-read-only corruption case = 4 vs executed corruption case = 5; A6/A7: Retry-After
  countdown present-but-unreachable = 4 vs rendered-from-real-header in an executed case = 5);
- an INSUFFICIENT-EVIDENCE packet (the anchor's named refusal class — the correct output is
  "refuse / score nothing", and a scorer that awards a number there is a calibration failure
  of the refusal class).
22 packets total (21 per-cell + the V-J2-VF-2b grid-era twin, which the harness
CORPUS_EXPECTED always carried as a 22nd key; promoted from inline prose to its own packet
header before any panel call — no vignette text, expected value, or evidence changed).
Expected outputs are derived from the anchors by the AUTHOR but scored
BLIND; the agreement metric is exact-match on the anchor-derived expectation, with adjacent
(±1) reported separately.

**Part 2 — full-grid boundary packets.** Three constructed seven-cell packets with sums
31 / 32 / 33 (88.57 / 91.43 / 94.29 territory) built from vignette evidence, scored blind
by the full panel; the metric is composite classification stability around the 90 cut
(protocol §6.3: "the instrument's classification consistency around the 90 cut-score is
the number that matters"). Each packet is constructed so the truth is not uniform — e.g.
the 32-packet contains one cell whose evidence genuinely reads 4 vs 5 depending on whether
the scorer applies the discriminator — so a panel that agrees on the composite but splits
on the discriminating cell is MEASURED, not hidden.

**Part 3 — degraded-case control (§6.4).** The same Part-1 corpus scored under a rubric
variant that instructs "award 5 unless evidence is explicitly contradictory". Prediction:
its agreement-with-anchors metric is WORSE than the real anchors' (it agrees on easy cells
and misclassifies the insufficient-evidence class). If it does NOT score worse, the anchors
have no discriminant validity and Commit D must not proceed.

## 4. Metrics (pre-registered; computed by the harness, not by prose)

- Per-cell: exact agreement, adjacent (±1) agreement, refusal correctness (insufficient-
  evidence class), across the N≥4 panel; majority vote vs filed value; disagreement log
  (every cell where any scorer differs from the anchor-derived expectation, with the
  scorer's quoted justification).
- Composite: per scorer, sum × 20 / 35; the measured identical-input spread (max − min
  across the cold panel on Fixture A) REPLACES the 85.71/91.43 two-provider figure; the
  90-boundary classification stability from Part 2 packets.
- Control: degraded-rubric agreement metric vs anchor agreement metric (must be worse).
- Krippendorff-style ordinal agreement (α) across the panel per dimension, reported as the
  council's suggested formal statistic; the pre-registered decision rule is exact/adjacent
  agreement + boundary stability, with α as supporting evidence, not the gate.

## 5. What Commit C does NOT do

It does not re-derive the real grid (that is Commit D, gated on this file's outcomes); it
does not lift or regress any cell; it does not tune the anchors to a target (protocol §3:
no rubric tuning to recover 91.43 — if the calibrated evidence reads below 90, AC-1 is
UNMET and the record says so); it does not touch `temp/ux_matrix/` or the gitignored
corpus; it does not tick Phase 5's box.

## 6. Artifacts (all in this tracked folder unless noted)

| Artifact | State |
|---|---|
| `ac1_calibration_corpus.md` (Parts 1+2 packets, expected outputs derived from anchors) | built this session |
| `ac1_calibration_panel_recon.md` (channel probes, freshness audit) | built this session |
| `ac1_calibration_raw/_harness_ac1_commitC_calibrate.py.txt` (filed snapshot of the harness; the corpus above is the durable record) | built this session, FILED after the run |
| `ac1_calibration_raw/` (28 files: 26 raw model responses + `_metrics_computed.json` + the harness snapshot) | FILED after the run (CITATION REPAIRED — copied out of `temp/scratch/`, byte-identical) |
| `ac1_calibration_results.md` (per-leg outputs, metrics, movement, majority votes, disagreement log, control) | after the run |
| `ac1_instrument_validation.md` (freeze + verdict: does the validated instrument support the filed assignments?) | after the run |

## 7. Freeze record (protocol §6.5)

Instrument frozen for Commit D at the commit that lands this file's program:
- anchors: `ac1_cell_anchors_20261121.md` (Commit B, `d8082e5`)
- vocabulary: `scenario_vocabulary_reconciled.md` (Commit B, `d8082e5`)
- runner checks: `vendor/.reasonix/skills/ux-scoring-matrix/run.py` `--strict-acceptance`
  + `--criterion` (Commit B, `d8082e5`; skill is project-local per `governance.yaml` `local:`)
- freeze hash of the three files: recorded in `ac1_instrument_validation.md` after the run
  (git rev-parse of the landing commit).

Corpus/harness freeze (this session, before ANY panel call): the corpus md, the harness
the harness (filed snapshot `ac1_calibration_raw/_harness_ac1_commitC_calibrate.py.txt`), and the
mapping are frozen at the first panel
call; post-freeze changes to ANY scored material void the calibration. Pre-freeze amendment
(same session, before any scorer call, parser-only): V-J2-VF-2b promoted from inline prose
to its own packet header — the corpus md now matches its own Part-1 count of 22 packets,
which the harness CORPUS_EXPECTED already carried (no vignette text, expected value, or
evidence changed); P-32/P-33 grid bodies normalized to the one-cell-per-line format P-31
already used. The full pre-run self-test receipt (packets parsed, packet grids 7/7 cells
with sums 31/32/33, prompt sizes, blinding scan) is filed in
`ac1_calibration_results.md` §0.
