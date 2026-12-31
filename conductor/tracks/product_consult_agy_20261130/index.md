# Index — `product_consult_agy_20261130`

**Status:** OPEN — shell only.
**Created:** 2026-12-01 · **Type:** consultation-carry · **Owner:** agent session (conductor shell dispatch)
**Reference doc:** `docs/consultation_agy_neon_xhigh_20261130.md` (external consultant **AGY**,
`gemini-4-neon-xhigh`, effort `xhigh`, session 2026-11-30, committed `8ee68ed`; raw reply at
`temp/agy_consult_20261130/response.txt`)

## Overview

On 2026-11-30 the external AGY consultation produced **50 ranked, actionable product to-dos** for
this extension, each with a To-do / Why / How and `file:line` citations. That record is committed but
unowned: nothing in the conductor registry carries it to disposition. This track is the carrier — it
turns the 50 items into a sequenced, falsifiable work program so the consultation becomes accountable
work rather than an archived opinion.

Its central finding is that **the product's core promise (a clean printable sheet) is broken today,
and the gates that should have caught it certify green anyway.** Print ships D&D Beyond's dark
background artwork and a 100%-opacity occluding shape layer; the bundled Archer template ships broken;
the `More` tray and the High-Contrast Color Picker CTA measure 1.2:1 and 1.1:1; `suppressResizeEvents()`
swallows the extension's own resize listeners at boot; `G-CONTRAST` audits synthetic markup that never
mounts the failing controls; `tryStep` swallows video-walkthrough failures; 161 of 431 browser cases
self-skip; `release:check` requires 6 of 67 specs.

## Scope

- **In:** disposition of items 1–50; P0 print fidelity, default-experience integrity, undo/autosave
  safety, security lockdown of the service-worker message handler, and making the verification gates
  real; the acceptance-criteria outline AC-0…AC-17; the consultant's what-not-to-build rulings as
  non-goals.
- **Out (this shell):** any product code, `docs/`, `vendor/`, `extension/` change; any `temp/issues/`
  card. The shell commit changes exactly four files plus `conductor/tracks.md` and `CHANGELOG.md`.
- **Out (per the rulings):** further LLM-judge calibration, any edit inside
  `ai_arrange_repair_20261121/` or `ai_arrange_improvement_20261103/`, `!important` layering as a fix,
  framework or rendering-engine rewrites, new AI providers beyond item 49's BYOK breadth, and any
  cloud/account/social feature.

## Goals

1. **Print fidelity** — what prints is what the user arranged: white page, correct shape layer order,
   no editor chrome (items 1, 2, 10, 46).
2. **Default experience** — the shipped template and default labels are trustworthy out of the box
   (items 3, 15, 19, 31, 47).
3. **Undo / redo / autosave integrity** — every mutation is reversible, autosaved, and named legibly
   (items 6, 12, 13, 14, 18, 35, 44).
4. **Real-DOM verification** — gates exercise mounted production UI and fail loudly; flag-gated
   self-skips are promoted into the mandatory release gate (items 9, 27, 28, 29, 30, 40, 41, 43, 45).
5. **Architectural simplification and payload economics** — dismantle the `main.js` monolith and the
   `!important` arms race; stop shipping duplicated character data (items 8, 17, 32, 38, 39).
6. **Accessibility depth and authoring breadth** — keyboard paths, contrast tokens, layout tools and
   shareable packs, without regressing 1–5 (items 4, 5, 20–26, 33, 34, 36, 37, 48, 49, 50).

## Reading order

| File | What it holds |
| --- | --- |
| `spec.md` | Reference-doc gate · *Sequencing-source fidelity note* · Audit Evidence (raw verdicts) · problem statement · P0/P1/P2 grouping of items 1–50 · Goals · AC-0…AC-17 · Non-goals · Risks & dependencies |
| `plan.md` | Current status · Phase 0 (shell authored; the guard run + the single local commit are **owed by the committing session**) · Gate 2 (Muse 3-review) · Phases 1–3 with `[ ]` checkboxes, per-phase acceptance criteria and verification commands · Close-out |
| `metadata.json` | `Status: OPEN`, dates, reference doc, phase map, hard constraints, verification commands, gate status, `deliberation: "not-required"` with reason |
| `conductor/tracks.md` | The registry row (Created 2026-12-01, Status OPEN, target, reference-doc citation, closes-on condition) |

## Gate status

| Gate | State |
| --- | --- |
| 1 — reference doc committed | **SATISFIED** (`docs/consultation_agy_neon_xhigh_20261130.md`, `8ee68ed`) |
| 2 — Muse 3-review on spec + plan | **NOT RUN** — required before Phase 1 is dispatched |
| 3 — frontier execution review | NOT RUN |
| 4 — intent reconciliation vs the reference doc | NOT RUN (this is the close-out condition) |

## Honest caveats carried forward

- **Two Phase-0 obligations are NOT done by this shell and are not claimed done.** This track was
  authored in a delegated sub-agent context with **no shell capability**: `python vendor/housekeeping_guard.py
  check` could not be executed and no `git commit` was made. The committing session owes both — run the
  guard, fix any finding naming this track, then make exactly ONE local commit containing
  `conductor/tracks/product_consult_agy_20261130/{index.md,spec.md,plan.md,metadata.json}`,
  `conductor/tracks.md` and `CHANGELOG.md`, and push nothing.
- **The tiering is derived.** The committed doc has no separate P0/P1/P2 sequencing section and no
  what-not-to-build heading — it ends at item 50's `Gate` line. The tiers come from the doc's ranked
  order, its line-13 impact ruling, and the per-item `Gate` fields, and are auditable because each
  tier names its item numbers. See `spec.md` → *Sequencing-source fidelity note*.
- **No claim against the live AI Arrange tracks.** `ai_arrange_improvement_20261103` still has AC-1 NOT
  CLAIMED MET and owns the scoring instrument; item 42 must be raised there before it lands here.
  `ai_arrange_repair_20261121` is CLOSED_UNMET_DISPOSITION and kept live only so its frozen
  corpus/anchor digests stay verifiable at their cited paths.
