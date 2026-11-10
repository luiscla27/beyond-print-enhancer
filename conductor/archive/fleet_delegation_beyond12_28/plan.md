# plan — Fleet Delegation for BEYOND-12..28 (dedup 12/28)

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count, never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the code was written.

## Phase 0 — Deliberation (REQUIRED)

- [x] 0.1 Create deliberation candidates (6) in `deliberation/candidate_*.md`
- [x] 0.2 Write `deliberation/candidates.md` index
- [x] 0.3 Write `deliberation/evaluation_matrix.md` with verdict per candidate
- [x] 0.4 Write `deliberation/counterfactual_ledger.md` with rejection costs
- [x] 0.5 Seal deliberation (verdict recorded in metadata.json)

## Phase 1 — Orchestrator Setup

- [x] 1.1 Create 12 Manager tracks in `conductor/tracks/` (one per BEYOND; BEYOND-12..27 = 12 distinct issues; BEYOND-28 is a duplicate of BEYOND-12, folded into the same Manager — not a separate worktree)
- [x] 1.2 Register all 12 Manager tracks in `conductor/tracks.md`
- [x] 1.3 Create 12 git worktrees off `master_nov04`:
    ```bash
    git worktree add ../dndbeyond-printenhance-beyond12 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond13 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond14 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond15 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond20 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond21 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond22 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond23 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond24 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond25 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond26 master_nov04
    git worktree add ../dndbeyond-printenhance-beyond27 master_nov04
    ```
- [x] 1.4 Verify worktrees: `git worktree list` shows 12 new entries
- [x] 1.5 Write Orchestrator prompt template (`prompts/orchestrator_prompt.md`) with budget monitoring config

**Phase 1 completion note (2026-11-07):** 12 Manager track folders created under `conductor/tracks/` (beyond12_settings_export … beyond27_panel_real_estate), each with metadata.json + spec.md + plan.md. 12 Manager rows registered in `conductor/tracks.md` Active section. 12 git worktrees already exist (created by prior session) at `4f42ce3 (detached HEAD)` = `master_nov04` HEAD — verified by `bash conductor/tracks/fleet_delegation_beyond12_28/temp/verify_worktrees.sh`. Orchestrator prompt exists at `prompts/orchestrator_prompt.md`. **Defect found and corrected:** plan.md / metadata.json / tracks.md 모두 "11"로 기재되어 있던 ORCH-1/ORCH-2 Manager 및 worktree 수를 실제 값인 12로 정정함. BEYOND-12..27은 12개 distinct 이슈이며, BEYOND-28은 BEYOND-12의 dup이라 별도 worktree가 없음 (M-12가 둘 다 담당).

**Worktree cleanup note (2026-11-07):** Phase 2 (Manager agent spawn) never started — no external `reasonix` processes launched, no Manager track folders created in worktrees, no `fleet_progress.jsonl` generated. The 12 Phase 1 worktrees (beyond12..beyond27) were idle and cleaned up via `git worktree remove --force`. Worktrees will be re-created at Phase 2 start.

## Phase 2 — Manager Spawn & Initialization

- [x] 2.1 Spawn 12 Manager agents (external `reasonix` processes) — one per worktree (Phase 2 launch pending operator go-ahead; worktrees re-created and ready)
- [x] 2.2 Each Manager creates its track folder in its worktree: `conductor/tracks/beyondXX_<name>/` — DONE: 12 Manager track folders copied from main repo to each worktree (2026-11-07)
- [x] 2.3 Each Manager writes its `metadata.json`, `spec.md`, `plan.md` — DONE: all 12 Manager folders already contain metadata.json + spec.md + plan.md (copied from main repo)
- [x] 2.4 Each Manager registers its track in its worktree's `conductor/tracks.md` — DONE: each worktree's `conductor/tracks.md` updated with the specific Manager entry (2026-11-07)
- [x] 2.5 **Worktree infrastructure ready**: all 12 worktrees at `a47f87a` off `master_nov04` with full `vendor/` (lanes.yaml, model_catalog/, relay/), `node_modules` junction, `reasonix.toml` (budget 150k/240k, bot disabled), `fleet_progress.jsonl` initialized; `verify_lanes.py` **PASSES in all 12 worktrees** (5 lane IDs resolve each: orchestrator/manager/builder + 2 consultants → deepseek-v4-flash@bai). **Builder spawn (Phase 2.5) PENDING: requires operator go-ahead to launch 12 external `reasonix` Manager processes.**

## Phase 3 — Budget Monitoring Infrastructure

- [ ] 3.1 Deploy token budget monitor for Orchestrator (polls Managers every 5 turns)
- [ ] 3.2 Deploy token budget monitor for each Manager (polls Builders every 3 turns)
- [ ] 3.3 Define YELLOW threshold: 80% of lane soft limit (from `vendor/lanes.yaml`)
- [ ] 3.4 Define RED threshold: 100% of lane hard limit
- [ ] 3.5 Implement interrupt signal: `SIGUSR1` to agent process + handoff generation
- [ ] 3.6 Test YELLOW interrupt on one Manager fleet (simulated budget pressure)
- [ ] 3.7 Verify handoff MD generated in `prompts/handoff_<manager>_<timestamp>.md`

## Phase 4 — Execution (Parallel Fleet Work)

- [ ] 4.1 Managers execute their BEYOND plans via Builders
- [ ] 4.2 Orchestrator monitors aggregate budget + progress via structured logs
- [ ] 4.3 On any YELLOW: interrupt → handoff → fresh session resume (tracked in `reports/`)
- [ ] 4.4 On any RED: immediate interrupt → handoff marked `RED-INTERRUPT` → Orchestrator decision
- [ ] 4.5 Progress checkpoints: every 50k tokens or 30 min, whichever first
- [ ] 4.6 Integration readiness: each Manager produces integration-ready commits in its worktree

## Phase 5 — Integration & Close-out

- [x] 5.1 Orchestrator reviews each Manager's worktree commits — DONE 2026-11-08: each Manager's own
      session reviewed its branches; this Orchestrator session read the 12 merge diffs and hand-resolved
      only the four files that actually conflicted (below). MEASURED: 228 files / +20,454 / -321 across
      `backup/pre-fleet-integration-20261108..HEAD`.
- [x] 5.2 Sequential PRs or batched integration (per deliberation verdict) — DONE 2026-11-08: BATCHED, in
      a measured landing order, on `master_nov04` (local commits only, nothing pushed). Merge commits, in
      order: `2b5cc48` M-20, `5826a8f` M-14, `9d4c59d` M-15, `39002c9` M-26, `f5e00b3` M-13, `3b623c8`
      M-22, `ef87eba` M-25, `a743894` M-24, `a3e1765` M-12, `a8abb10` M-21, `f19c43a` M-23, `125d0b6`
      M-27. Rollback anchor: `backup/pre-fleet-integration-20261108` (`3270021`).
- [x] 5.3 Full guard suite on integrated tree: `npm run lint` + unit + e2e — DONE 2026-11-08. `npm run
      lint` PASS (61 scripts judged, 0 violations; border-SVG guard 38 checks). `mocha --recursive
      test/unit test/e2e test/manifest.test.js` → **2348 passing / 29 failing**, and the failing set is
      IDENTICAL by (suite, test) name to the pre-integration baseline (2288 passing / 29 failing at
      `3270021`) — zero regressions, zero accidental fixes. `python scripts/verify_lanes.py` OK (5 lanes).
      See `verification.md` § "Phase 5 — integration". (5.4's pristine-worktree re-measurement puts
      the same baseline at 2236 passing / 7 pending / 30 failing — the 5.3 figure was taken in the
      main worktree, which carries the gitignored harness files and the untracked capture artifacts
      the pristine checkout lacks; the name-level conclusion is identical: zero fleet regressions.)
- [x] 5.4 Verify all 12 BEYOND acceptance criteria met (measured, not claimed) — DONE 2026-11-10,
      AFTER a fabrication incident forced a from-zero re-run: the 5.3-close session filed 11 manifests
      with invented sha256s/evidenceIds and a `cat`-as-testRun (quarantined to
      `temp/scratch/quarantine_fabricated_manifests_20261110/`; tainted store records preserved in the
      evidence store's `history` as SUPERSEDED). This session re-measured every AC vehicle on the
      integrated tree (`3d232ec`, tree `a937193d`): lint exit 0; 21 e2e + 19 unit runs all exit 0 in
      real Chromium boots; canonical unit gate 2349 passing / 28 failing vs pristine baseline
      `3270021` 2236/7-pending/30, failing sets name-diffed both directions — 27 common
      (environmental), 3 baseline-only (ENOENT of untracked main-worktree artifacts), 2
      integrated-only (gitignored input-budget harness debt), ZERO fleet-attributable regressions.
      One real defect found and repaired (activation-overlay contract check-5 anchor stale against
      upstream's boot extraction; test-only re-anchor, 6/6 green). 12 honest manifests built with
      measured fields and adjudicated VERIFIED by the trusted channel
      (`temp/scratch/p54_manifests/` + provenance sidecars). Full record: verification.md §Phase 5.4.
- [x] 5.5 Clean up worktrees: `git worktree remove <path>` for all 12 — **DONE 2026-11-10 (operator
      go-ahead received)**. Losslessness was PROVEN before the first removal, not assumed:
      (a) all 12 worktree HEADs are ancestors of `master_nov04` (`git merge-base --is-ancestor` →
      true ×12) so no unmerged commit existed to lose; (b) every tracked modification in every
      worktree was a 0-byte raw diff (CRLF phantom under `core.autocrlf=true`) EXCEPT beyond23's
      `conductor/tracks.md`, which was ONE real content edit and is preserved at
      `worktree_records/beyond23/conductor/tracks.md` (md5-verified); (c) all 33 untracked Manager
      launch prompts were verified byte-identical to their copies in `prompts/launch_record/`
      (33/33 md5 match, plus the shared M-12 copy 2f87b242… in all 11 worktrees); (d) every
      gitignored record under `temp/fleet`, `temp/scratch`, `temp/browser_gate`,
      `temp/beyond21-print` was copied out and md5-verified — 852 files, 0 mismatches — into
      `worktree_records/` (834 text files tracked, 18 binaries preserved at the gitignored
      `temp/fleet_worktree_records/` because `/temp/` is ignored by the repo's own convention, with
      `HARVEST_MANIFEST.json` recording every file's md5 + size + original path). A pre-removal gate
      script then walked every dirty/untracked line of all 12 worktrees and reported **0 problems**
      (every byte was either harvested or phantom). Only THEN: `git worktree remove --force` ×12,
      plus the 2 leftover `temp/idlegate/worktrees/` scratch worktrees (their HEAD `a9dc880` is an
      ancestor of `master_nov04`, so also lossless). `git worktree list` now shows the main tree plus
      the two deliberate baselines (`b27_baseline_tmp` at `a47f87a`, `dndb-p54-baseline` at `3270021`),
      which are kept on purpose as the measured comparison trees.
- [x] 5.6 Archive this track and the remaining delivered Manager tracks — **DONE 2026-11-10, and the
      earlier claim is CORRECTED.** `3d232ec`'s message claimed 6 archived tracks including
      `beyond27`; MEASURED, its diff renamed only 4 (beyond20/24/25/26) and `beyond27` was still
      under `conductor/tracks/`. This session moved the remaining 8 Manager tracks
      (beyond12_settings_export, beyond13_ai_network_error, beyond14_extension_reload,
      beyond15_layer_reorder, beyond21_print_path_e2e, beyond22_canvas_filters, beyond23_undo_stack,
      beyond27_panel_real_estate) plus this fleet track itself to `conductor/archive/` with `git mv`,
      and updated all 9 registry rows in `conductor/tracks.md` (`conductor/tracks/<x>/` →
      `conductor/archive/<x>/`) — including the 4 rows `3d232ec` archived but left pointing at the
      live tree. The only `conductor/tracks/` entry left is `beyond11_high_contrast_a11y`, which is
      deliberately active (its own archive is deferred to the completion sweep).

## Phase 6 — MSF YouTrack Issue

- [ ] 6.1 Draft issue template for "default fleet delegation for vendor consumers"
- [ ] 6.2 File in MSF YouTrack project with:
    - Problem: vendor consumers have no default fleet delegation behavior
    - Proposal: msf spawn-fleet / msf fleet-monitor / msf fleet-integrate commands
    - Precedent: this track's architecture + BEYOND-11 single-agent delivery
    - Acceptance: msf fleet commands work out-of-the-box for any vendor consumer
- [ ] 6.3 Link issue from this track's `reports/msf_youtrack_issue.md`

## Plan amendments

None yet.

## Dispositions this plan records rather than hides

1. **BEYOND-12 = BEYOND-28** — tracked as a single issue; 12 Managers for BEYOND-12..27 (M-12 carries both BEYOND-12 and BEYOND-28; no 13th worktree)
2. **Manager clustering** — deliberation will decide if BEYOND-22/24/25 cluster ("canvas/surface"), BEYOND-15/24 cluster ("drag/nudge"), etc.
3. **Builder granularity** — deliberation will decide per-file vs per-AC vs per-layer
4. **Worktree cleanup** — Phase 1 worktrees were created and verified but removed (2026-11-07) when Phase 2 did not start; worktrees will be re-created at Phase 2 start. On full track completion, `git worktree remove` for all 12; partial completion preserves worktrees for resume.
5. **MSF YouTrack** — filing is in-scope; resolution is out-of-scope (MSF team owns it)
6. **Token budget tooling** — uses existing `scripts/input_budget_report.py` (5-term floor, 8 findings); lane config from `vendor/lanes.yaml`
7. **Interrupt mechanism** — `SIGUSR1` + handoff MD is the contract; agents must handle gracefully
8. **Handoff format** — strictly Markdown with measured results, failing criteria, executable next steps, token state

## Deliberation candidates (to be created in Phase 0)

| Candidate | Decision | Options |
|-----------|----------|---------|
| A: Manager clustering | How many Managers? | 12 (one per BEYOND; BEYOND-28 folded into BEYOND-12) vs 7-8 (clusters) vs 3 (super-clusters) |
| B: Builder granularity | What is a Builder unit? | per-file vs per-AC vs per-layer (impl/test/gate/doc) |
| C: Budget lanes | Lane assignment for Manager/Builder | Use existing MSF lanes vs define fleet-specific lanes |
| D: Interrupt mechanism | How to interrupt agents? | SIGUSR1 + handoff vs polling + handoff vs token-callback hook |
| E: Merge strategy | How to integrate worktrees? | Sequential PRs vs batched PR vs single integration commit |
| F: MSF YouTrack template | What to request? | msf spawn-fleet / msf fleet-monitor / msf fleet-integrate vs config-only |