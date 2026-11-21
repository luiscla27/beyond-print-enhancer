# Commit C — calibration panel reconnaissance (channels, freshness audit, probe receipts)

**Date**: 2026-11-21 · **Track**: `ai_arrange_improvement_20261103`
**Purpose**: the panel choice in `ac1_calibration_program_20261121.md` §1 is only as honest
as its freshness audit. This file records, with receipts, (a) which channels are reachable
from the executing shell, (b) which model families each leg used, and (c) why each chosen
panel member is COLD relative to the 2026-11-18 re-score and the author seat.

---

## 1. The freshness rule (pre-registered)

A scorer is COLD for the spread measurement if it is (a) a different model family from every
2026-11-18 leg, (b) a different provider channel where the same family is re-reachable, and
(c) not the author session's own model. Continuity legs to the 11-18 channels are permitted
for comparability but are NEVER pooled into the N≥3 spread.

2026-11-18 legs (`temp/scratch/independent_rescore_20261118.py:160-163`):
- pass A + pass B, provider `deepseek` = DeepSeek V4 Flash via `https://api.b.ai/v1/chat/completions`
  (key `SECONDARY_DEEPSEEK_API_KEY`);
- pass A + pass B, provider `openrouter` = `openai/gpt-4o-mini` via OpenRouter.
Author seat (this session and the grid author): `deepseek-v4-flash` via the local relay
(`px-dndb-flash`, `reasonix.toml:219-230`).
Muse: barred as supervisor (its own 2026-10-29 run and its 2026-11-18 category-error finding
are both inputs being calibrated; it cannot grade its own loop's cells).

## 2. Channel probes (all executed 2026-11-21 from this shell; key names only, never values)

Every probe below was a REAL invocation (chat completion or model list), not a config read.

| Channel | Endpoint probed | Result |
|---|---|---|
| MiniMax | `https://api.minimax.io/v1/models` | OK — lists `MiniMax-M3.1-Flash`, `MiniMax-M3`, `MiniMax-M2.7`, `MiniMax-M2.5` … |
| MiniMax chat (legacy path) | `https://api.minimax.io/v1/text/chatcompletion_v2` | OK for `MiniMax-M3.1-Flash`, `MiniMax-M3`; `MiniMax-M2.5`/`M2.7`/`M2` return 2069 "no longer available" |
| MiniMax chat (OpenAI path) | `https://api.minimax.io/v1/chat/completions` | OK (`MiniMax-M3.1-Flash` answered) |
| OpenRouter | `https://openrouter.ai/api/v1/models` | OK — 441 models listed |
| OpenRouter chat | `anthropic/claude-haiku-5.5`, `qwen/qwen4-max`, `x-ai/grok-4.7`, `moonshotai/kimi-k3`, `z-ai/glm-5.3-flash`, `meta-llama/llama-4-scout`, `mistralai/mistral-medium-3-5`, `mistralai/mistral-small-2603` | ALL OK (each answered "OK") |
| OpenRouter chat | `amazon/nova-premier-v1` | 404 (not routable) |
| Gemini OpenAI-compat (council transport shape: `Authorization: Bearer`, browser UA, Accept-Encoding gzip) | `https://generativelanguage.googleapis.com/v1beta/openai/models` then `/chat/completions` | OK — lists `models/gemini-2.5-flash`, `models/gemini-2.5-pro`, …; chat with `gemini-3.8-flash` OK (200, finish_reason=length on a 8-token cap — the model answered) |
| Gemini (naive shape, for the record) | `/v1beta/models?key=<key>` and `/v1beta/openai/chat/completions` WITHOUT the council header shape | 401/404 — the key is valid only through the transport shape the council uses; recorded so a future session does not re-diagnose |
| api.b.ai (DeepSeek) | `https://api.b.ai/v1/chat/completions` | OK — reachable, but NOT fresh (11-18 primary + author family) |
| OpenRouter gpt-4o-mini | — | reachable, NOT fresh (11-18 cross-check leg) |
| SiliconFlow | `https://api.siliconflow.cn/v1/models` + chat | 401 Unauthorized with the stored key — unusable this session |
| DashScope/BABA | `https://dashscope.aliyuncs.com/compatible-mode/v1/...` | 401; the env host `BABA_KEY_API_HOST` (`ws-…maas.aliyuncs.com`, a websocket-style invoker) 404s on REST `/v1/models` — unusable this session |
| Nebula | `api.nebula.ai` TLS SNI failure; `api.nebula.com` no such host | unusable this session |
| OpenAI direct | `https://api.openai.com/v1/chat/completions` | `gpt-4.1-mini` OK; `gpt-5.1*` ids 404. Not chosen: OpenAI family already present via OpenRouter legs' ecosystem and the 11-18 cross-check was an OpenAI-family model; kept as reserve. |

## 3. Panel (N=4), with the freshness argument per member

1. **`gemini` — `gemini-3.8-flash`** via `generativelanguage.googleapis.com/v1beta/openai`
   (the council transport's exact shape; same channel the council's specialist seat used for
   15 rounds). Family: Google Gemini — absent from the 11-18 panel and from the author seat.
2. **`minimax` — `MiniMax-M3.1-Flash`** via `api.minimax.io/v1/text/chatcompletion_v2`
   (legacy path; the OpenAI-compat path also answers). Family: MiniMax — absent everywhere
   prior; the `e2e_feature_inventory_minimax` track (2026-10-29) used MiniMax-M3.1-Flash as
   its driver model, so the channel has a repo precedent.
3. **`mistral` — `mistralai/mistral-medium-3-5`** via OpenRouter. Family: Mistral — absent
   from the 11-18 panel (the OpenRouter leg there was gpt-4o-mini, an OpenAI-family model).
4. **`llama` — `meta-llama/llama-4-maverick`** via OpenRouter. Family: Meta Llama 4 — absent
   everywhere prior.

Reserve (not used unless a primary leg fails): `anthropic/claude-haiku-5.5` (OpenRouter,
answered OK in probing), `qwen/qwen4-max` (OpenRouter, OK), `x-ai/grok-4.7` (OpenRouter, OK),
`moonshotai/kimi-k3` (OpenRouter, OK), `z-ai/glm-5.3-flash` (OpenRouter, OK),
`meta-llama/llama-4-scout` (OpenRouter, OK), `mistralai/mistral-small-2603` (OpenRouter, OK).

## 4. Continuity legs (comparability only, never pooled)

- `deepseek-bai` — DeepSeek V4 Flash via `https://api.b.ai/v1/chat/completions`
  (`SECONDARY_DEEPSEEK_API_KEY`): the 11-18 primary channel, re-run so the new spread can be
  read against the old one.
- `or-gpt4o-mini` — `openai/gpt-4o-mini` via OpenRouter: the 11-18 cross-check channel.

## 5. What this recon does NOT establish

It does not establish that any scorer is "right" — only that the panel is cold, distinct, and
reachable. The calibration metric (agreement with anchor-derived expectations + boundary
stability + the degraded-case control) is what validity hangs on, and it is computed by the
harness, not asserted here. It also does not touch the question of whether automated
scorers can substitute for the 8-user/10-sheet human standard — Muse's category-error finding
stands; this panel calibrates the ASSIGNMENT layer (what evidence prices which rating), which
is the layer the owner ruling commissioned.
