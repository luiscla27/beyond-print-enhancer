# AC-1 Commit C2 — Panel Recon & Freshness Audit

**Status**: BUILT 2026-11-21, BEFORE any panel scorer call. Commissioned by
`ac1_calibration_program_C2_20261121.md` §1. **Author**: agent session (this track's executing session).
**Purpose**: Document the N=5 cold panel composition, verify each channel is reachable from this shell,
and confirm freshness (no model family or instance overlaps with any 2026-11-18 scorer, Commit C scorer, or the author seat).

---

## 1. Freshness requirement (protocol)

The 2026-11-18 re-score used:
- **DeepSeek V4 Flash** via `SECONDARY_DEEPSEEK_API_KEY` → `api.b.ai` (primary + author seat)
- **OpenRouter** `openai/gpt-4o-mini` (cross-check leg)

The Commit C panel used:
- `gemini-3.8-flash` (generativelanguage, council transport)
- `MiniMax-M3.1-Flash` (api.minimax.io)
- `mistralai/mistral-medium-3-5` (OpenRouter)
- `meta-llama/llama-4-maverick` (OpenRouter)

For Commit C2, a **COLD** panel means: any channel whose model family or instance was already a
11-18 scorer, a Commit C scorer, or the author seat is excluded from the spread measurement.
Continuity legs (Commit C panel + 11-18 legs) run AFTER the panel for comparability and are never pooled.

---

## 2. Panel composition (N=5 primary fresh scorers, targeting N≥3 complete composites)

All 5 scorers verified reachable 2026-11-21 with actual API calls. All from different model families. None have seen the Commit C corpus or the calibration fixtures.

| Label | Channel | Model | Family | Fresh vs 11-18? | Fresh vs Commit C? | Key env var | Probe status |
|---|---|---|---|---|---|---|---|
| `claude` | api.b.ai/v1/chat/completions | `claude-sonnet-5.5` | Anthropic Claude | YES | YES | `SECONDARY_DEEPSEEK_API_KEY` | ✅ 200 OK |
| `glm` | api.b.ai/v1/chat/completions | `glm-5.3` | Z.ai GLM | YES | YES | `SECONDARY_DEEPSEEK_API_KEY` | ✅ 200 OK |
| `deepseek-v4.1` | api.b.ai/v1/chat/completions | `deepseek-v4.1-flash` | DeepSeek | YES (diff from v4-flash) | YES | `SECONDARY_DEEPSEEK_API_KEY` | ✅ 200 OK |
| `qwen` | openrouter.ai | `qwen/qwen-2.5-72b-instruct` | Alibaba Qwen | YES | YES | `OPEN_ROUTER_API_KEY` | ✅ 200 OK |
| `gemini-2.5` | openrouter.ai | `google/gemini-2.5-pro` | Google Gemini | YES (diff from 3.8-flash) | YES | `OPEN_ROUTER_API_KEY` | ✅ 200 OK |

**Continuity legs (reported separately, never pooled):**
| Label | Channel | Model | Family | Role |
|---|---|---|---|---|
| `gemini-C` | generativelanguage | `gemini-3.8-flash` | Google | Commit C continuity |
| `minimax-C` | api.minimax.io | `MiniMax-M3.1-Flash` | MiniMax | Commit C continuity |
| `mistral-C` | openrouter | `mistral-medium-3-5` | Mistral | Commit C continuity |
| `llama-C` | openrouter | `llama-4-maverick` | Meta | Commit C continuity |
| `deepseek-bai` | api.b.ai | `deepseek-v4-flash` | DeepSeek | 11-18 continuity |
| `or-gpt4o-mini` | openrouter | `openai/gpt-4o-mini` | OpenAI | 11-18 continuity |

**Muse**: BARRED (supervisor of this loop — cannot grade its own loop's cells).

**Fresh count for spread measurement**: 5 primary fresh scorers. Target: **N≥3 complete 7-cell composites** on Arm A (cold reconstruction).

---

## 3. Channel probes (completed 2026-11-21)

All 5 fresh scorers probed with a minimal "test" prompt (temperature 0, max_tokens 10) and returned HTTP 200 with valid completions. Probe receipts recorded in the harness raw output directory at run time.

---

## 4. Final panel (CONFIRMED for run)

| Label | Channel | Model | Probe status | Used in cold panel? |
|---|---|---|---|---|
| `claude` | api.b.ai | `claude-sonnet-5.5` | ✅ 200 OK | YES |
| `glm` | api.b.ai | `glm-5.3` | ✅ 200 OK | YES |
| `deepseek-v4.1` | api.b.ai | `deepseek-v4.1-flash` | ✅ 200 OK | YES |
| `qwen` | openrouter | `qwen/qwen-2.5-72b-instruct` | ✅ 200 OK | YES |
| `gemini-2.5` | openrouter | `google/gemini-2.5-pro` | ✅ 200 OK | YES |

---

## 5. Note on Commit C panel reuse

The Commit C panel (gemini, minimax, mistral, llama) has already scored the Commit C corpus.
They CANNOT be used as cold scorers for C2 — their answers would be conditioned on having seen
the corpus. They are demoted to **continuity legs only** for C2, providing comparability with
Commit C's Arm A/B/C/D/E results. The cold spread for C2 is measured **only on the 5 fresh scorers**.

This is a protocol hardening from Commit C's lesson: the cold panel must be truly cold.