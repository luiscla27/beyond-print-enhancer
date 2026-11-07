import os, json

ROOT = r"C:\luiscla27\projects\dndbeyond-printenhance"
CT = os.path.join(ROOT, "conductor", "tracks")

MANAGERS = [
    ("beyond12_settings_export", "BEYOND-12", "settings export/import", "M-12"),
    ("beyond13_ai_network_error", "BEYOND-13", "AI network error handling", "M-13"),
    ("beyond14_extension_reload", "BEYOND-14", "extension reload persistence", "M-14"),
    ("beyond15_layer_reorder", "BEYOND-15", "layer reorder drag-and-drop", "M-15"),
    ("beyond20_success_confirmation", "BEYOND-20", "success confirmation after Save", "M-20"),
    ("beyond21_print_path_e2e", "BEYOND-21", "print path e2e", "M-21"),
    ("beyond22_canvas_filters", "BEYOND-22", "Canvas Filters surface", "M-22"),
    ("beyond23_undo_stack", "BEYOND-23", "undo stack depth/history", "M-23"),
    ("beyond24_rotate_keyboard", "BEYOND-24", "rotate + keyboard-nudge", "M-24"),
    ("beyond25_upload_lifecycle", "BEYOND-25", "upload lifecycle states", "M-25"),
    ("beyond26_spells_ui", "BEYOND-26", "Spells UI Details", "M-26"),
    ("beyond27_panel_real_estate", "BEYOND-27", "panel real-estate", "M-27"),
]


def beyond_id_short(slug):
    return slug.split("_")[0].replace("beyond", "")


PLAN_TEMPLATE = """# plan — {mgr_id}: {title}

Verification vehicles are named per step. Every claim in `verification.md` is a command + a count,
never an inference from reading code. Boxes are `[x]` only where the command was RUN, not where the
code was written.

## Phase 0 — Deliberation

- [ ] 0.1 Deliberation required if this Manager nominates more than 1 cluster (single-issue Managers
      inherit the orchestrator's per-AC Builder verdict; record `not_carried` if genuinely single-answer)

## Phase 1 — Manager Setup

- [ ] 1.1 Create this Manager's track folder in its worktree: `conductor/tracks/{slug}/`
- [ ] 1.2 Write `metadata.json`, `spec.md`, `plan.md`
- [ ] 1.3 Register this track in the worktree's `conductor/tracks.md`
- [ ] 1.4 Spawn initial Builders per the per-AC Builder verdict (orchestrator deliberation B)

## Phase 2 — Execution

- [ ] 2.1 Builders implement each AC in the worktree
- [ ] 2.2 Each Builder appends one JSONL line to `fleet_progress.jsonl`
- [ ] 2.3 Manager monitors Builder token budgets (polls every 3 turns)
- [ ] 2.4 On YELLOW: interrupt + handoff MD; on RED: immediate interrupt + RED-INTERRUPT handoff

## Phase 3 — Integration Readiness

- [ ] 3.1 Guard suite green in the worktree: `npm run lint` + unit + e2e
- [ ] 3.2 All ACs measured (command + count), not claimed
- [ ] 3.3 Local commits only; worktree ready for collision-ordered integration

## Phases 4-6

- [ ] handled by the Orchestrator (fleet monitoring, integration, YouTrack filing)
"""


SPEC_TEMPLATE = """# spec — {mgr_id}: {title}

## 1. Purpose

This Manager owns end-to-end delivery of {issue} in its own git worktree off `master_nov04`.
It is an external Reasonix Manager (not an in-context subagent). It spawns external Builder agents
per work unit, monitors their token budgets, and reports progress to the Orchestrator via
`fleet_progress.jsonl`.

## 2. Worktree

- Worktree: `../dndbeyond-printenhance-{beyond_id_short}`
- Base ref: `master_nov04`
- Local commits ONLY — never push to any remote

## 3. Builder Granularity

Per-AC Builder units, with Manager-authorized splits for oversized ACs (orchestrator deliberation B).

## 4. Token Budget Protocol

- Lane: `fleet-manager` (derived from `vendor/lanes.yaml`, annotated sources, calibrated after first measured run)
- YELLOW: >= 80% of lane soft limit -> interrupt Builders, generate handoff MD from `fleet_progress.jsonl`
- RED: >= 100% of lane hard limit -> immediate interrupt, handoff marked `RED-INTERRUPT`
- Poll Builders every 3 turns

## 5. Handoff Format

Markdown at `prompts/handoff_{mgr_id}_<timestamp>.md`:
- Work Completed (measured, command+count)
- Failing Acceptance Criteria (verbatim)
- Next Steps (executable)
- Token State (used/soft/hard/remaining, GREEN|YELLOW|RED)
- Environment (worktree, git status, lane, base commit)

## 6. Acceptance Criteria

Set by this Manager's spec + the BEYOND card's ACs. Every AC is verified by a command + a count.
"""


def make_metadata(slug, issue_id, title, mgr_id):
    by_short = beyond_id_short(slug)
    m = {
        "name": slug,
        "id": slug,
        "msf_key": "BEYOND-" + by_short,
        "parent": "fleet_delegation_beyond12_28",
        "tracked_issue": issue_id,
        "type": "manager",
        "deliberation": (
            "inherited_per_ac (single-issue Manager; per-AC Builder verdict "
            "from orchestrator deliberation B)"
        ),
        "created": "2026-11-07",
        "completed": None,
        "status": "ACTIVE",
        "goal": (
            f"Deliver {issue_id} ({title}) to integration-ready state in its own "
            "worktree off master_nov04. Spawn Builders per per-AC unit, monitor Builder "
            "token budgets, generate handoff MDs on YELLOW/RED, report progress to the "
            "Orchestrator via fleet_progress.jsonl."
        ),
        "issues": [],
        "acceptance_criteria": {
            "track": slug,
            "criteria": {
                "AC-1": "Manager track folder created in worktree with metadata.json, spec.md, plan.md",
                "AC-2": "Manager track registered in worktree's conductor/tracks.md",
                "AC-3": "Builders spawned per per-AC unit; fleet_progress.jsonl appended per completed unit",
                "AC-4": "Builder token budgets monitored (poll every 3 turns); YELLOW/RED interrupt + handoff tested",
                "AC-5": "Guard suite green in worktree: npm run lint + unit + e2e",
                "AC-6": "All BEYOND ACs measured (command + count), worktree integration-ready",
                "AC-7": "Local commits only; no pushes",
            },
        },
        "evidence": {
            "registry": "conductor/tracks.md entry " + slug,
            "worktree": "../dndbeyond-printenhance-" + by_short,
            "progress_log": "fleet_progress.jsonl",
        },
        "non_goals": [
            "This Manager does NOT implement product code directly — Builders do, in the worktree only",
            "This Manager does NOT modify the Orchestrator's track folder",
            "This Manager does NOT push to any remote",
        ],
        "delivery": {
            "commits": [],
            "pushed": False,
        },
        "environment": {
            "os": "windows/amd64",
            "python": "python3",
            "npm": "npm",
            "node": "node",
        },
        "metadata_version": "1.0",
    }
    return m


def main():
    created = []
    for slug, issue_id, title, mgr_id in MANAGERS:
        d = os.path.join(CT, slug)
        os.makedirs(d, exist_ok=True)
        by_short = beyond_id_short(slug)

        meta_path = os.path.join(d, "metadata.json")
        with open(meta_path, "w", encoding="utf-8") as f:
            json.dump(make_metadata(slug, issue_id, title, mgr_id), f, indent=2, ensure_ascii=False)
            f.write("\n")

        spec_path = os.path.join(d, "spec.md")
        with open(spec_path, "w", encoding="utf-8") as f:
            f.write(SPEC_TEMPLATE.format(
                slug=slug,
                beyond_id_short=by_short,
                issue=issue_id,
                title=title,
                mgr_id=mgr_id,
            ))
            f.write("\n")

        plan_path = os.path.join(d, "plan.md")
        with open(plan_path, "w", encoding="utf-8") as f:
            f.write(PLAN_TEMPLATE.format(
                slug=slug,
                beyond_id_short=by_short,
                issue=issue_id,
                title=title,
                mgr_id=mgr_id,
            ))
            f.write("\n")

        created.append(slug)

    print("created stubs for", len(created), "managers")
    for s in created:
        print("  ", s)


if __name__ == "__main__":
    main()
