# Cross-project filing: MSF-482 — `skill/ceo-mission` must run unattended

**Filed**: 2026-11-13
**Instrument**: `python vendor/tools/file_issue/cli.py temp/youtrack_specs/msf_ceo_mission_unattended.json --apply`
**Result**: `CREATED AND READ BACK: MSF-482` (`State: Triage`, project `MSF`, `origin_project` = `dndbeyond-printenhance`)
**Receipt**: `temp/issue_filings/MSF-482.json`
**Spec (authoritative issue body)**: `temp/youtrack_specs/msf_ceo_mission_unattended.json`
**Tracker receipt read before filing**: `MSF_YOUTRACK_PROJECT_KEY=MSF python vendor/youtrack/reader.py read --root .`
→ `READ: MSF at revision 0883efb73f26 across 239 issue(s)`; the duplicate guard found no unresolved
issue carrying the summary.

## Why this project filed it

`skill/ceo-mission` was executed here (2026-11-13) to run the accessibility_rescore Phase 3 mission.
It could not run as advertised, and the reason is in the skill's own text, not in this consumer's
usage: the mission's authority is a set of quoted **owner** decisions, four of its T1/T2 artifacts are
"sourced OWNER quote", a wind-down cannot be instructed by anyone but the OWNER, a takeover needs an
"explicit owner go/no-go", and the attestation phase demands an **independent** attesting seat with
"MEASURED isolation" plus a second review of the registration. The user's stated purpose for the skill
— delegated to GPT Astra — is a fully unattended chain whose non-builder hierarchy exists to manage
token budget and reinitialize context between sessions so the mission completes on a single run.

The filed report states the current behaviour as WRONG and asks for two specific changes (no
operator-required step; ONE automated attestor whose verdict is accepted on the msf verification
ladder), while explicitly preserving the evidence discipline (single-writer token ledger, append-only
control publications, delivery digest wrapper, declare-before-produce, sealed-byte immutability).

## Measured evidence carried in the filed body

Twelve cited locations, gathered by grep over this consumer's stamped copy
(`.reasonix/skills/ceo-mission/SKILL.md` + `annex/CEO_CHAIN_REFERENCE.md`):

- `SKILL.md` — 49-50 (independence claim #2 + mandatory second review), 65 (attestor row: "no write
  access AT ALL (measured, not claimed)"), 112 (T2/T3 = independent attestation **and** independent
  review), 234 (`INDEPENDENCE_FAILURE` fires on "unverifiable isolation"), 369 ("every go/no-go are
  the owner's").
- `annex/CEO_CHAIN_REFERENCE.md` — 67 (OWNER owns D1-D5, "cannot be delegated by implication"),
  174-175 (four decision artifacts authored by OWNER quote alone), 372 ("only OWNER instructs CEO
  wind-down"), 413 (takeover "requires explicit owner go/no-go"), 440 (`OWNER_DECISION_PENDING`
  halt), 686 (T1: "Wait for OWNER's literal choice"), 1932 (T3 uses "the owner-designated" channel).

## What this project did instead, and the mechanism it needed

The mission's Phase 3 was run through `skill/orchestrator`'s instrument instead
(`vendor/tools/orchestrator/`), because that instrument is already unattended. Two measured
properties of it are worth recording here because the filed issue leans on them:

1. **The caller must outlive the spawn.** `spawn()` launches the child detached
   (`CREATE_NEW_PROCESS_GROUP | DETACHED_PROCESS`) and its own docstring requires "an orchestrator
   turn that monitors, not a fire-and-forget bash call". Measured 2026-11-13: a launcher that exits
   immediately leaves a **0-byte** events file and a dead child; the same launch with the launcher
   sleeping 90 s wrote 2,537 bytes ending in `run_done`. Three earlier Phase-3 spawns died this way.
2. **`spawn()` builds its brief from `project_root()`, not from `--dir`.** A worktree passed only as
   `--dir` yields a brief whose absolute track/report/handoff paths point OUTSIDE the child's own
   checkout: measured, the session ran 181 s, made 140 tool calls, tripped the loop guard four times
   and ended `run_done ok:false` with **zero files written**. The cure is to root the ORCHESTRATOR in
   the worktree (cwd + `sys.path` + `project_root()` all resolving there, with `vendor/`,
   `.reasonix/`, `prompts/`, `reasonix.toml`, `temp/secrets.env` and the track folder materialized
   beside it) and pass no `--dir` at all.

Both findings are the practical form of "no operator-required step": an unattended chain has to
carry its own launcher lifetime and its own path rooting, because there is no operator turn to repair
either one.
