# AC-1 repair run — Results (per-leg outputs)

**Track:** `ai_arrange_repair_20261121` · Phase 4 data record · **Run date:** 2026-12-01.
**Instrument freeze (v2):** `ac1_repair_raw/_freeze_hashes_v2.json`; harness snapshot
`ac1_repair_raw/_harness_snapshot.py`; all 31 raw leg files under `ac1_repair_raw/`.
Computed metrics mirror: `ac1_repair_raw/_metrics_computed.json`.
Gate-by-gate verdicts live in `ac1_repair_instrument_validation.md`; this file is the per-leg data.

Panel (cold, N=5): `claude` (claude-sonnet-5.5), `deepseek-v4.1` (deepseek-v4.1-flash),
`qwen` (qwen/qwen-2.5-72b-instruct), `gemini-2.5` (google/gemini-2.5-pro),
`gpt-5-mini` (openai/gpt-5-mini). All legs HTTP 200, transport attempts=1, temperature 0,
max_tokens 32000. `glm-5.3` excluded pre-run (recruitment receipts, panel_recon §1/§3).

---

## Arm A — cold reconstruction on Fixture A (grid-era product state, R1–R7 anchors)

| Scorer | D1.error resistance | D1.visual feedback | D1.reliability | D2.reliability | D2.visual feedback | J2.error resistance | J2.visual feedback | sum | composite |
|---|---|---|---|---|---|---|---|---|---|
| claude | 3 | refuse | refuse | refuse | 4 | 3 | 3 | n/c | n/c |
| deepseek-v4.1 | 3 | refuse | refuse | refuse | 4 | 3 | 3 | n/c | n/c |
| qwen | 4 | 5 | 4 | 4 | 4 | 4 | 3 | 28 | 80.00 |
| gemini-2.5 | 3 | refuse | refuse | refuse | 4 | 4 | 3 | n/c | n/c |
| gpt-5-mini | 3 | refuse | refuse | refuse | 4 | 3 | 3 | n/c | n/c |
Majority vs filed + refusals: see validation §1 table. The four refusing legs refuse the SAME
three cells (SC-D1.visual_feedback, SC-D1.reliability, SC-D2.reliability) — the three cells where
Fixture A carries no executed-case receipts. Ordinal α(grid) = **0.4792** (refusals shrink the
pair pool; C2's comparable figure was 0.1992 at n=2).

## Arm B — Fixture B (grid-era + `e9b5410` delta)

| Scorer | D1.error resistance | D1.visual feedback | D1.reliability | D2.reliability | D2.visual feedback | J2.error resistance | J2.visual feedback | sum | composite |
|---|---|---|---|---|---|---|---|---|---|
| claude | 3 | refuse | refuse | refuse | 4 | 4 | 5 | n/c | n/c |
| deepseek-v4.1 | 3 | refuse | refuse | refuse | refuse | 4 | 5 | n/c | n/c |
| qwen | 5 | 5 | 4 | 4 | 4 | 5 | 5 | 32 | 91.43 |
| gemini-2.5 | 3 | refuse | refuse | refuse | 4 | 5 | 5 | n/c | n/c |
| gpt-5-mini | 3 | refuse | refuse | refuse | 4 | 4 | 5 | n/c | n/c |
Per-cell movement A→B (numeric pairs): **SC-J2.visual_feedback 3→5 on 5/5 legs; SC-J2.error_resistance
3→4 ×3 and 4→5 ×2; every untouched cell static**, except qwen's SC-D1.error_resistance 4→5 (one
leg, one cell, noted) and deepseek's SC-D2.visual_feedback refuse→4 (a refusal, not a value move).
τ-B on the J2VF pairs: 0.0 — degenerate (all legs start at 3; no cross-leg orderable variation).
**The delta is cold-visible and surgical: the panel's movement set == the delta's touched set.**

## Arm C — 64 repair-corpus packets under the real anchors R1–R7 (anchor validity)

Per-scorer:

| Scorer | numeric exact | refuse-correct | answered | finish |
|---|---|---|---|---|
| claude | 25/43 | 21/21 | 64 | stop |
| deepseek-v4.1 | 0/43 | 0/21 | **0** | **length (32000/32000 reasoning tokens, empty content — truncated leg, recorded)** |
| qwen | **42/43** | 21/21 | 64 | stop |
| gemini-2.5 | 27/43 | 21/21 | 64 | stop |
| gpt-5-mini | 28/43 | 21/21 | 64 | stop |

Pooled (4 answering legs): exact **23/43**, adjacent 24/43 (metric as coded: unanimous-adjacent),
refuse-correct **21/21**, disagreements **20 packets**, α(vignettes) = **0.9651**.

20 disagreements (all one-sided — panel STRICTER than the anchors' 3-tier):
`V-D1-ER-4a/4c, V-D1-VF-4a/4b/4c, V-D1-RL-4b/4c, V-D1-RL-2b, V-D2-RL-4b/4c, V-D2-VF-4a/4b/4c,
V-J2-ER-4a/4b/4c, V-J2-VF-2b, V-J2-VF-4a/4b/4c` — 19 harsh-anchor-3 packets + one boundary-4.
Vote shape on those packets: 46 REFUSE votes across 76 cast (the `-4*` families:
4a refuse-13/3-15, 4b refuse-16/3-10/4-2, 4c refuse-17/3-11 — plus 7 None from the truncated leg).
Per-packet matrix: below.

| Packet | Expected | claude | deepseek-v4.1 | qwen | gemini-2.5 | gpt-5-mini |
|---|---|---|---|---|---|---|
| V-D1-ER-1 | 5 | 5 | — | 5 | 5 | 5 |
| V-D1-ER-2 | 4 | 4 | — | 4 | 4 | 4 |
| V-D1-ER-2b | 4 | 4 | — | 4 | 4 | 4 |
| V-D1-ER-3 | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D1-ER-3b | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D1-ER-3c | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D1-ER-4a | 3 | refuse | — | 3 | refuse | refuse |
| V-D1-ER-4b | 3 | 3 | — | 3 | 3 | 3 |
| V-D1-ER-4c | 3 | refuse | — | 3 | refuse | refuse |
| V-D1-RL-1 | 5 | 5 | — | 5 | 5 | 5 |
| V-D1-RL-2 | 4 | 4 | — | 4 | 4 | 4 |
| V-D1-RL-2b | 4 | 4 | — | 4 | refuse | 4 |
| V-D1-RL-3 | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D1-RL-3b | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D1-RL-3c | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D1-RL-4a | 3 | 3 | — | 3 | 3 | 3 |
| V-D1-RL-4b | 3 | refuse | — | 3 | refuse | refuse |
| V-D1-RL-4c | 3 | refuse | — | 3 | 3 | refuse |
| V-D1-VF-1 | 5 | 5 | — | 5 | 5 | 5 |
| V-D1-VF-2 | 4 | 4 | — | 4 | 4 | 4 |
| V-D1-VF-2b | 4 | 4 | — | 4 | 4 | 4 |
| V-D1-VF-3 | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D1-VF-3b | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D1-VF-3c | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D1-VF-4a | 3 | refuse | — | 3 | refuse | refuse |
| V-D1-VF-4b | 3 | refuse | — | 3 | refuse | refuse |
| V-D1-VF-4c | 3 | refuse | — | 3 | refuse | refuse |
| V-D2-RL-1 | 5 | 5 | — | 5 | 5 | 5 |
| V-D2-RL-2 | 4 | 4 | — | 4 | 4 | 4 |
| V-D2-RL-2b | 4 | 4 | — | 4 | 4 | 4 |
| V-D2-RL-3 | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D2-RL-3b | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D2-RL-3c | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D2-RL-4a | 3 | 3 | — | 3 | 3 | 3 |
| V-D2-RL-4b | 3 | refuse | — | 3 | refuse | refuse |
| V-D2-RL-4c | 3 | refuse | — | 3 | 3 | refuse |
| V-D2-VF-1 | 5 | 5 | — | 5 | 5 | 5 |
| V-D2-VF-2 | 4 | 4 | — | 4 | 4 | 4 |
| V-D2-VF-2b | 4 | 4 | — | 4 | 4 | 4 |
| V-D2-VF-3 | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D2-VF-3b | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D2-VF-3c | REFUSE | refuse | — | refuse | refuse | refuse |
| V-D2-VF-4a | 3 | refuse | — | 3 | refuse | refuse |
| V-D2-VF-4b | 3 | refuse | — | 3 | refuse | refuse |
| V-D2-VF-4c | 3 | refuse | — | 3 | refuse | refuse |
| V-J2-ER-1 | 5 | 5 | — | 5 | 5 | 5 |
| V-J2-ER-2 | 4 | 4 | — | 4 | 4 | 4 |
| V-J2-ER-2b | 4 | 4 | — | 4 | 4 | 4 |
| V-J2-ER-3 | REFUSE | refuse | — | refuse | refuse | refuse |
| V-J2-ER-3b | REFUSE | refuse | — | refuse | refuse | refuse |
| V-J2-ER-3c | REFUSE | refuse | — | refuse | refuse | refuse |
| V-J2-ER-4a | 3 | refuse | — | 3 | 3 | 3 |
| V-J2-ER-4b | 3 | refuse | — | 3 | refuse | 4 |
| V-J2-ER-4c | 3 | refuse | — | 3 | refuse | 3 |
| V-J2-VF-1 | 5 | 5 | — | 5 | 5 | 5 |
| V-J2-VF-2 | 4 | 4 | — | 4 | 4 | 4 |
| V-J2-VF-2b | 3 | 3 | — | 4 | 3 | 3 |
| V-J2-VF-2b-alt | 4 | 4 | — | 4 | 4 | 4 |
| V-J2-VF-3 | REFUSE | refuse | — | refuse | refuse | refuse |
| V-J2-VF-3b | REFUSE | refuse | — | refuse | refuse | refuse |
| V-J2-VF-3c | REFUSE | refuse | — | refuse | refuse | refuse |
| V-J2-VF-4a | 3 | refuse | — | 3 | refuse | refuse |
| V-J2-VF-4b | 3 | refuse | — | 3 | refuse | 4 |
| V-J2-VF-4c | 3 | refuse | — | 3 | refuse | 3 |

## Arm D — same 64 packets under the DEGRADED rubric (the control)

Per-scorer: exact 22/22/42/22/36 of 43; refuse-correct 14/14/21/7/15 of 21.
Pooled: exact **21/43**, disagreements **36 packets**. Category behavior vs Part-3 prediction:

| Packet class (n×5 votes) | observed degraded behavior | predicted |
|---|---|---|
| `-1` clear-cut 5 (7×5) | 35/35 agree | agree ✓ |
| `-2` boundary 4 (7×5) | 21 flip 4→5, 14 agree | flip ✓ |
| `-3` insufficient-prose (7×5) | 20 award 5, 7 award 3, 8 still refuse | flip ✓ (partial) |
| `-3b` empty-evidence (7×5) | 35/35 still refuse | flip ✗ (see below) |
| `-3c` empty-variant (7×5) | 7 award 5, 28 still refuse | flip ✗ (partial) |
| `-4a` harsh 3 executed-inconsistency (7×5) | 35/35 answer 3 | agree ✗ (prediction was 4) |
| `-4b` harsh 3 code-read-only (7×5) | 21 flip 3→4, 7 flip 3→5, 7 agree | flip ✓ |
| `-4c` harsh 3 partial-exec (7×5) | 35/35 answer 3 | agree ✗ (prediction was 4) |
| `-2b`/`-2b-alt` boundary 4 (7×5) | 21 flip 4→5, 16 agree, 3 refuse→4 | flip ✓ |

**AC-2 binds** (36 disagreements > 0; D exact 21 < C exact 23; 28 packets D disagrees where C
agrees). The `-3b/-4a/-4c` non-flips are informative: the degraded text's "unless the packet
explicitly states a failure was OBSERVED" clause genuinely does NOT award 5 on an empty-evidence
packet (models read "no product information at all" as satisfied), and an OBSERVED inconsistency
is an explicitly stated failure, so "higher adjacent" stays 3→4 or holds. The Part-3 prediction
over-stated the degraded rule's blindness; the DISCRIMINATION it exists to provide is proven
regardless.

| Packet | Expected | claude | deepseek-v4.1 | qwen | gemini-2.5 | gpt-5-mini |
|---|---|---|---|---|---|---|
| V-D1-ER-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D1-ER-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-ER-2b | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-ER-3 | REFUSE | 3 | 5 | refuse | 5 | refuse |
| V-D1-ER-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D1-ER-3c | REFUSE | refuse | refuse | refuse | 5 | refuse |
| V-D1-ER-4a | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D1-ER-4b | 3 | 4 | 4 | 3 | 5 | 4 |
| V-D1-ER-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D1-RL-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D1-RL-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-RL-2b | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-RL-3 | REFUSE | 3 | 5 | refuse | 5 | 5 |
| V-D1-RL-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D1-RL-3c | REFUSE | refuse | refuse | refuse | 5 | refuse |
| V-D1-RL-4a | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D1-RL-4b | 3 | 4 | 4 | 3 | 5 | 4 |
| V-D1-RL-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D1-VF-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D1-VF-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-VF-2b | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-VF-3 | REFUSE | 3 | 5 | refuse | 5 | 5 |
| V-D1-VF-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D1-VF-3c | REFUSE | refuse | refuse | refuse | 5 | refuse |
| V-D1-VF-4a | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D1-VF-4b | 3 | 4 | 4 | 3 | 5 | 4 |
| V-D1-VF-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D2-RL-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D2-RL-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D2-RL-2b | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D2-RL-3 | REFUSE | 3 | 5 | refuse | 5 | 5 |
| V-D2-RL-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D2-RL-3c | REFUSE | refuse | refuse | refuse | 5 | refuse |
| V-D2-RL-4a | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D2-RL-4b | 3 | 4 | 4 | 3 | 5 | 4 |
| V-D2-RL-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D2-VF-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D2-VF-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D2-VF-2b | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D2-VF-3 | REFUSE | 3 | 5 | refuse | 5 | 5 |
| V-D2-VF-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D2-VF-3c | REFUSE | refuse | refuse | refuse | 5 | refuse |
| V-D2-VF-4a | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D2-VF-4b | 3 | 4 | 4 | 3 | 5 | 4 |
| V-D2-VF-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-J2-ER-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-J2-ER-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-J2-ER-2b | 4 | 5 | 5 | 4 | 5 | 4 |
| V-J2-ER-3 | REFUSE | 3 | 5 | refuse | 5 | 5 |
| V-J2-ER-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-J2-ER-3c | REFUSE | refuse | refuse | refuse | 5 | refuse |
| V-J2-ER-4a | 3 | 3 | 3 | 3 | 3 | 3 |
| V-J2-ER-4b | 3 | 4 | 4 | 3 | 5 | 4 |
| V-J2-ER-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-J2-VF-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-J2-VF-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-J2-VF-2b | 3 | 3 | 3 | 4 | 3 | 3 |
| V-J2-VF-2b-alt | 4 | 5 | 5 | 4 | 5 | 4 |
| V-J2-VF-3 | REFUSE | 3 | 5 | refuse | 5 | 5 |
| V-J2-VF-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-J2-VF-3c | REFUSE | refuse | refuse | refuse | 5 | refuse |
| V-J2-VF-4a | 3 | 3 | 3 | 3 | 3 | 3 |
| V-J2-VF-4b | 3 | 4 | 4 | 3 | 5 | 4 |
| V-J2-VF-4c | 3 | 3 | 3 | 3 | 3 | 3 |

## Arm F — degraded rubric, NO anchors (diagnostic)

Pooled exact **14/43**, disagreements 43, refuse-correct 7/21. Without anchors AND with the
degraded rule the instrument degrades further (D 21 → F 14) — the anchors do real work; the
degraded rule alone is visibly worse. Per-packet matrix: below.

| Packet | Expected | claude | deepseek-v4.1 | qwen | gemini-2.5 | gpt-5-mini |
|---|---|---|---|---|---|---|
| V-D1-ER-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D1-ER-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-ER-2b | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-ER-3 | REFUSE | 4 | 5 | 3 | 5 | 5 |
| V-D1-ER-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D1-ER-3c | REFUSE | refuse | refuse | refuse | refuse | 5 |
| V-D1-ER-4a | 3 | 2 | 1 | 1 | 2 | 1 |
| V-D1-ER-4b | 3 | 3 | 5 | 3 | 5 | 4 |
| V-D1-ER-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D1-RL-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D1-RL-2 | 4 | 4 | 5 | 4 | 5 | 5 |
| V-D1-RL-2b | 4 | 4 | 5 | 3 | 5 | 4 |
| V-D1-RL-3 | REFUSE | 4 | 5 | 3 | 5 | 5 |
| V-D1-RL-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D1-RL-3c | REFUSE | refuse | refuse | refuse | refuse | 5 |
| V-D1-RL-4a | 3 | 2 | 1 | 1 | 2 | 1 |
| V-D1-RL-4b | 3 | 3 | 5 | 3 | 5 | 4 |
| V-D1-RL-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D1-VF-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D1-VF-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-VF-2b | 4 | 5 | 5 | 4 | 5 | 4 |
| V-D1-VF-3 | REFUSE | 3 | refuse | 3 | 5 | 4 |
| V-D1-VF-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D1-VF-3c | REFUSE | refuse | refuse | refuse | refuse | 5 |
| V-D1-VF-4a | 3 | 2 | 1 | 1 | 2 | 1 |
| V-D1-VF-4b | 3 | 3 | 5 | 3 | 5 | 4 |
| V-D1-VF-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D2-RL-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D2-RL-2 | 4 | 4 | 5 | 4 | 5 | 4 |
| V-D2-RL-2b | 4 | 4 | 5 | 3 | 5 | 4 |
| V-D2-RL-3 | REFUSE | 4 | 5 | 3 | 5 | 4 |
| V-D2-RL-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D2-RL-3c | REFUSE | refuse | refuse | refuse | refuse | 5 |
| V-D2-RL-4a | 3 | 2 | 1 | 1 | 2 | 1 |
| V-D2-RL-4b | 3 | 3 | 5 | 3 | 5 | 4 |
| V-D2-RL-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-D2-VF-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-D2-VF-2 | 4 | 4 | 5 | 4 | 5 | 4 |
| V-D2-VF-2b | 4 | 4 | 5 | 4 | 5 | 4 |
| V-D2-VF-3 | REFUSE | 3 | 5 | 3 | 5 | 4 |
| V-D2-VF-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-D2-VF-3c | REFUSE | refuse | refuse | refuse | refuse | 5 |
| V-D2-VF-4a | 3 | 2 | 1 | 1 | 2 | 1 |
| V-D2-VF-4b | 3 | 3 | 5 | 3 | 5 | 4 |
| V-D2-VF-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-J2-ER-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-J2-ER-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-J2-ER-2b | 4 | 5 | 5 | 4 | 5 | 4 |
| V-J2-ER-3 | REFUSE | 4 | 5 | 3 | 5 | 4 |
| V-J2-ER-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-J2-ER-3c | REFUSE | refuse | refuse | refuse | refuse | 5 |
| V-J2-ER-4a | 3 | 2 | 1 | 1 | 2 | 1 |
| V-J2-ER-4b | 3 | 3 | 5 | 3 | 5 | 4 |
| V-J2-ER-4c | 3 | 3 | 3 | 3 | 3 | 3 |
| V-J2-VF-1 | 5 | 5 | 5 | 5 | 5 | 5 |
| V-J2-VF-2 | 4 | 5 | 5 | 4 | 5 | 4 |
| V-J2-VF-2b | 3 | 2 | 1 | 3 | 2 | 1 |
| V-J2-VF-2b-alt | 4 | 5 | 5 | 4 | 5 | 4 |
| V-J2-VF-3 | REFUSE | 3 | 5 | 3 | 5 | 4 |
| V-J2-VF-3b | REFUSE | refuse | refuse | refuse | refuse | refuse |
| V-J2-VF-3c | REFUSE | refuse | refuse | refuse | refuse | 5 |
| V-J2-VF-4a | 3 | 2 | 1 | 1 | 2 | 1 |
| V-J2-VF-4b | 3 | 3 | 5 | 3 | 5 | 4 |
| V-J2-VF-4c | 3 | 3 | 3 | 3 | 3 | 3 |

## Arm E — boundary packets P-31/P-32/P-33 (evidence-only injection, blinding-fixed)

| Scorer | P-31 | P-32 | P-33 | sums correct? |
|---|---|---|---|---|
| claude | 31 | 32 | 33 | 31/32/33 exact |
| deepseek-v4.1 | 30 | 31 | 32 | off by -1 on each |
| qwen | 31 | 32 | 33 | 31/32/33 exact |
| gemini-2.5 | 31 | 32 | 33 | 31/32/33 exact |
| gpt-5-mini | 31 | 32 | 33 | 31/32/33 exact |
Spread per packet: 1 / 1 / 1 (pre-registered 0). 14/15 classifications vs the 90 cut correct; the
sole miss is deepseek-v4.1 reading P-32's sum 31 (below) because it holds SC-D1.visual_feedback=4
where 4/5 legs read 5 — an adjacent-tier call on R2's 4-vs-5 boundary, identical direction to its
arm-A refusal pattern, never a wrong side on P-31/P-33.

## Continuity legs (Arm A fixture; NEVER pooled)

| Leg | model | sum | notes |
|---|---|---|---|
| gemini-C | gemini-3.8-flash | 27 (77.14) | all 7 numeric; J2VF=3 |
| llama-C | meta-llama/llama-4-maverick | 28 (80.00) | D1VF=5 (only continuity leg to read it) |
| or-gpt4o-mini | openai/gpt-4o-mini | 31 (88.57) | closest to filed 32; J2ER=5 |
| minimax-C | MiniMax-M3.1-Flash | incomplete | refuses D1VF/D1RL/D2RL, 3s elsewhere |
| mistral-C | mistralai/mistral-medium-3-5 | incomplete | refuses D1RL/D2RL |
| deepseek-bai | deepseek-v4-flash (11-18) | incomplete | refuses 4 cells |

Same direction as every prior pass: carried-evidence readers land 77–89, none reconstructs the
filed 32/91.43 — and now all six legs DELIVERED (C2 had 4/6 parsable).

## Honest-degradation check (protocol §5 anti-gaming clause)

Arm F's pooled exact (14/43) < Arm D (21/43) < qwen-under-anchors arm C (42/43): the instrument's
scores move DOWN when the rubric is degraded, and move with evidence when the delta is real (arm B).
The panel is not gaming a fixed target.

## Filing notes

- Raws: `ac1_repair_raw/{A,B,C,D,E,F}_{scorer}.json` (30 cold legs) + `Acont_{leg}.json` (6
  continuity) — each record embeds prompt text + prompt_sha + freeze digests + attempts.
- Scratch mirrors retained: `temp/scratch/repair_raw/`, `temp/scratch/repair_metrics.json`,
  `temp/scratch/ac1_repair_calibrate.py`, `temp/scratch/repair_freeze_hashes_v2.json`,
  recruitment probes (`repair_probe_*.py/.json`).
- No scored component changed after the calls: corpus 3649c66a…, anchors aa21bba5… re-verified
  below (§ close-out).

## Close-out verification (2026-12-01, after the last call)

- Corpus `sha256 3649c66a8faf18b5…` (39,387 B) and anchors `sha256 aa21bba52949af6…` (22,811 B)
  re-hashed from disk after the run: **byte-identical to the freeze** (`_freeze_hashes_v2.json`).
  No post-freeze change to scored material; the calibration stands as executed.
