# spec — Fleet Delegation for BEYOND-12..28 (dedup 12/28)

## 1. Purpose

This track defines the **fleet delegation architecture** for delivering 11 BEYOND issues in parallel using external Reasonix agents (not subagents). The architecture is three-level:

```
Orchestrator (this track: fleet_delegation_beyond12_28)
    ├── Manager: BEYOND-12 (settings export/import)
    ├── Manager: BEYOND-13 (AI network error handling)
    ├── Manager: BEYOND-14 (extension reload persistence)
    ├── Manager: BEYOND-15 (layer reorder drag-and-drop)
    ├── Manager: BEYOND-20 (success confirmation after Save)
    ├── Manager: BEYOND-21 (print path e2e)
    ├── Manager: BEYOND-22 (Canvas Filters surface)
    ├── Manager: BEYOND-23 (undo stack depth/history)
    ├── Manager: BEYOND-24 (rotate + keyboard-nudge)
    ├── Manager: BEYOND-25 (upload lifecycle states)
    ├── Manager: BEYOND-26 (Spells UI Details)
    └── Manager: BEYOND-27 (panel real-estate)
```

Each Manager spawns **Builders** (external Reasonix agents) per work unit. All agents run in **isolated git worktrees** off `master_nov04`.

## 2. Agent Roles

### Orchestrator (this track)
- Creates and registers Manager tracks
- Spawns Manager agents (external `reasonix` processes)
- Monitors **aggregate token budgets** across all fleets
- On YELLOW: interrupts fleet, generates handoff MD
- Files MSF YouTrack issue for default fleet behavior

### Manager (one per BEYOND issue or logical cluster)
- Owns a single BEYOND issue end-to-end
- Spawns Builders for concrete work units (implementation, tests, gates, docs)
- Monitors **fleet token budget** (own + Builders)
- On YELLOW: interrupts Builders, generates fleet handoff MD
- Reports progress to Orchestrator via structured log

### Builder (spawned per work unit)
- Single-purpose: implement, test, document, or gate one artifact
- Runs in the Manager's worktree
- Reports token usage + result to Manager
- On YELLOW: generates unit handoff MD

## 3. Worktree Isolation

Each Manager fleet gets a dedicated worktree:

```bash
git worktree add ../dndbeyond-printenhance-beyond12 master_nov04
git worktree add ../dndbeyond-printenhance-beyond13 master_nov04
# ... etc for each Manager
```

- Worktrees are **disposable** — deleted on fleet completion
- Base commit: `master_nov04` (HEAD after BEYOND-11 commits)
- No cross-worktree contamination; merge only via Orchestrator PRs

## 4. Token Budget Protocol

**Budget sources:**
- `scripts/input_budget_report.py` — 5-term floor, 8 findings (F1-F8)
- Lane config: `vendor/lanes.yaml` (or `lanes.yaml` at root)
- Per-agent soft/hard limits from lane assignment

**Monitoring:**
- Orchestrator polls Manager token usage every N turns
- Manager polls Builder token usage every M turns
- **YELLOW threshold**: ≥80% of soft limit (configurable per lane)
- **RED threshold**: ≥100% of hard limit = immediate interrupt

**On YELLOW:**
1. Interrupt subordinate agent (send interrupt signal)
2. Generate handoff MD: `prompts/handoff_<manager>_<timestamp>.md`
3. Handoff contains:
   - Work completed (with measured results, not claims)
   - Failing acceptance criteria (verbatim from track plan)
   - Next concrete steps (no prose, executable commands)
   - Token state (used, soft, hard, remaining)
   - Environment snapshot (git status, worktree path, lane)

**On RED:**
1. Immediate interrupt (no grace)
2. Handoff generated + marked `RED-INTERRUPT`
3. Fleet paused until Orchestrator authorizes resume

## 5. Handoff Format (Markdown)

```markdown
# Handoff: <manager|builder> <id> — <timestamp>

## Work Completed (measured)
- <file>: <command run> → <result> (exit code, counts, timings)
- ...

## Failing Acceptance Criteria
- [AC-N] <verbatim criterion from track plan>
- ...

## Next Steps (executable)
1. <command to run>
2. <command to run>
...

## Token State
- used: <tokens>
- soft: <limit>
- hard: <limit>
- remaining: <tokens>
- status: GREEN|YELLOW|RED

## Environment
- worktree: <path>
- git status: <output>
- lane: <lane name>
- base commit: <sha>
```

## 6. Deliberation Requirements

**Required** (declared in metadata.json). Candidates to evaluate:

1. **Manager clustering**: one Manager per BEYOND vs. clustered (e.g., BEYOND-22+24+25 = "canvas/surface" cluster)
2. **Builder granularity**: per-file vs. per-AC vs. per-layer (implementation/test/gate/doc)
3. **Budget lanes**: which MSF lanes for Manager vs. Builder (different risk profiles)
4. **Interrupt mechanism**: signal-based vs. polling vs. token-callback hook
5. **Merge strategy**: sequential PRs vs. batched PR vs. single integration commit
6. **MSF YouTrack filing**: exact issue template for "default fleet delegation for vendor consumers"

## 7. Acceptance Criteria (Orchestrator level)

| ID | Criterion |
|----|-----------|
| ORCH-1 | All 11 Manager tracks created and registered in `conductor/tracks.md` |
| ORCH-2 | 11 git worktrees created off `master_nov04` |
| ORCH-3 | Orchestrator token budget monitor running (polls Managers) |
| ORCH-4 | Manager token budget monitors running (polls Builders) |
| ORCH-5 | YELLOW interrupt + handoff generation tested on at least one fleet |
| ORCH-6 | MSF YouTrack issue filed with template for default fleet behavior |
| ORCH-7 | At least 3 BEYOND issues delivered to integration-ready state |
| ORCH-8 | All fleets cleaned up (worktrees removed) on track completion |

## 8. Non-Goals

- This track does NOT implement any BEYOND feature directly
- This track does NOT modify product code (js/, test/, scripts/)
- This track does NOT run unit/e2e tests for BEYOND features (Managers do)
- MSF YouTrack issue is filed but resolution is out of scope
