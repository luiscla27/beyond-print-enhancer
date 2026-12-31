"""Scratch one-off: append M-25's per-AC JSONL rows to temp/fleet/fleet_progress.jsonl."""
import io
import json

NOTE = "token_state.used is the schema default 0 — this session exposes no token counter, so nothing is invented"

rows = [
    {
        "agent": "M-25", "issue": "BEYOND-25", "ac": "AC-1", "status": "done",
        "commands": [{"cmd": "ls conductor/tracks/beyond25_upload_lifecycle/", "exit": 0,
                      "counts": "8 entries: metadata.json, spec.md, plan.md, verification.md, final_report.md, deliberation/ (9 files)"}],
        "touched": ["conductor/tracks/beyond25_upload_lifecycle/metadata.json",
                    "conductor/tracks/beyond25_upload_lifecycle/spec.md",
                    "conductor/tracks/beyond25_upload_lifecycle/plan.md"],
        "token_state_note": NOTE,
    },
    {
        "agent": "M-25", "issue": "BEYOND-25", "ac": "AC-2", "status": "done",
        "commands": [{"cmd": "grep -n beyond25 conductor/tracks.md", "exit": 0,
                      "counts": "1 track block (line 117), status flipped to [x] this session"}],
        "touched": ["conductor/tracks.md"],
        "token_state_note": NOTE,
    },
    {
        "agent": "M-25", "issue": "BEYOND-25", "ac": "AC-3", "status": "adapted",
        "commands": [{"cmd": "grep -rln \"spawnBuilder|spawn_builder|fleet_spawn\" .", "exit": 1,
                      "counts": "0 files — no Builder-spawn instrument exists; units delivered in-session"},
                     {"cmd": "wc -l temp/fleet/fleet_progress.jsonl", "exit": 0, "counts": "7 lines (this batch)"}],
        "touched": [],
        "token_state_note": NOTE,
    },
    {
        "agent": "M-25", "issue": "BEYOND-25", "ac": "AC-4", "status": "adapted",
        "commands": [{"cmd": "python scripts/input_budget_report.py --check", "exit": 0,
                      "counts": "the Manager's own budget instrument ran; no subordinate process exists to poll or interrupt"}],
        "touched": [],
        "token_state_note": NOTE,
    },
    {
        "agent": "M-25", "issue": "BEYOND-25", "ac": "AC-5", "status": "done",
        "commands": [{"cmd": "npm run lint", "exit": 0, "counts": "SCRIPTS HYGIENE OK · 61 scripts · 70 rows"},
                     {"cmd": "npx mocha test/unit/upload_lifecycle.test.js --timeout 15000", "exit": 0, "counts": "8/8"},
                     {"cmd": "npx mocha test/browser_e2e/upload_lifecycle_states.spec.js --timeout 900000", "exit": 0, "counts": "3/3"},
                     {"cmd": "npx mocha test/browser_e2e/custom_shapes_upload.spec.js --timeout 900000", "exit": 0, "counts": "5/5 (sibling regression)"},
                     {"cmd": "npx mocha --recursive test/unit test/e2e test/manifest.test.js", "exit": 30,
                      "counts": "2244 passing / 7 pending / 30 failing — all 30 pre-existing, 0 regressions vs a HEAD baseline worktree"}],
        "touched": ["test/unit/upload_lifecycle.test.js",
                    "test/browser_e2e/upload_lifecycle_states.spec.js",
                    "test/browser_e2e/_helpers/inject.js"],
        "token_state_note": NOTE,
    },
    {
        "agent": "M-25", "issue": "BEYOND-25", "ac": "AC-6", "status": "done",
        "commands": [{"cmd": "npx mocha test/unit/upload_lifecycle.test.js --timeout 15000", "exit": 0,
                      "counts": "the card's 3 states have 8 unit + 3 e2e cases behind them; verification.md §1/§2/§4"}],
        "touched": ["js/shape_picker.js", "js/storage.js"],
        "token_state_note": NOTE,
    },
    {
        "agent": "M-25", "issue": "BEYOND-25", "ac": "AC-7", "status": "done",
        "commands": [{"cmd": "git log --oneline a47f87a..HEAD", "exit": 0, "counts": "session commits, all local"},
                     {"cmd": "git status --porcelain", "exit": 0, "counts": "clean after the final commit; no push was ever run"}],
        "touched": [],
        "token_state_note": NOTE,
    },
]

with io.open("temp/fleet/fleet_progress.jsonl", "a", encoding="utf-8", newline="\n") as fh:
    for row in rows:
        row["token_state"] = {"used": 0, "soft": 150000, "hard": 240000}
        fh.write(json.dumps(row, ensure_ascii=False) + "\n")
print("appended", len(rows))
