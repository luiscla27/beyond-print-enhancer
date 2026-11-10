# Worktree records — the lossless Phase 5.5 harvest (2026-11-10)

Phase 5.5 removes the 12 fleet worktrees. `git worktree remove` destroys the worktree
directory, and a worktree's gitignored `temp/` is invisible to git — it would be lost
without a copy. This folder is that copy, taken BEFORE the removal, md5-verified file
by file (`temp/scratch/p55_harvest_worktree_records.py`), and committed so it survives.

## Layout

`<worktree>/<original-relative-path>` — the original worktree-relative path is preserved
exactly, so a citation like `temp/fleet/fleet_progress.jsonl` in a track's verification.md
still resolves to `beyond<N>/temp/fleet/fleet_progress.jsonl` here.

- `beyond12/ … beyond27/` — one folder per fleet worktree (beyond12's is the main tree's
  own sibling worktree `dndbeyond-printenhance-beyond12`; its prompts were already
  committed in-run, but its `temp/fleet` + `temp/scratch` records live only on disk).
- `beyond23/conductor/tracks.md` — M-23's one REAL tracked-content edit (the only
  non-CRLF modification in any worktree): the registry row it rewrote while running.
  Preserved because `git worktree remove` would have discarded it.
- `HARVEST_MANIFEST.json` — every harvested file with md5 + byte size + source path.
  Text files list their tracked destination; binaries list their gitignored
  preservation destination.

## What is here, by class

- `temp/fleet/fleet_progress.jsonl` (10 worktrees) — the per-AC delivery ledger: agent,
  issue, AC, status, the exact commands run with exit codes and measured counts, token
  state, touched files. This is the fleet's own record of what each Manager and Builder
  actually executed; the registry rows and verification.md files cite it.
- `temp/fleet/` rest — builder handoffs (YELLOW/RED-INTERRUPT), budget-probe outputs,
  metrics, baseline logs (beyond27's `baselines/mocha_before.log` is the cited
  no-new-failure baseline), probe scripts, trajectory jsonls.
- `temp/scratch/` — per-track working notes: thornvine deliberation records
  (`tv_leg2_20261009/` snapshots, identical across worktrees — deduped to ONE canonical
  copy at `beyond12/…/leg2-round50.json` plus pointer files; the manifest records the
  original md5 at every path), lint/e2e logs, helper scripts.
- `temp/browser_gate/`, `temp/beyond21-print/` (beyond21) — gate artifacts and print-path
  probe outputs.

## What is NOT here (measured, deliberate)

- Playwright chromium profile caches (`temp/.pw-e2e-*`, hundreds of binary cache files) —
  disposable browser junk, not record. Excluded at copy time.
- Binaries: PDFs (beyond21's 8.5 MB `probe.pdf` ×2 + `print-path.pdf`) and PNGs
  (beyond22's pixel captures) are REPRODUCIBLE probe outputs, not the record itself.
  They are preserved losslessly but gitignored at `temp/fleet_worktree_records/`
  (the repo's own convention: `/temp/` is ignored, `.gitignore:137`), and
  `HARVEST_MANIFEST.json` records each one's md5 + size + original path so the record
  of what existed is durable and the bytes are still on disk.
- `node_modules/`, `vendor/`, `.reasonix/`, `reasonix.exe`, `reasonix.toml` — environment,
  not record. The 12 worktrees were verified to carry no unmerged COMMITS (all 12 HEADs
  are ancestors of `master_nov04`, `git merge-base --is-ancestor` true ×12) and no
  unharvested content (every untracked file was either a harvested prompt, a harvested
  record here, or CRLF phantom dirt; every real content diff was either beyond23's
  tracks.md, preserved above, or nothing).

## Verification performed

- 852 files copied, md5 compared source vs destination: 0 mismatches.
- 33 untracked Manager launch prompts verified byte-identical to their harvested copies
  in `prompts/launch_record/` (see README there) before removal.
- Tracked-file dirt in every worktree classified: 0-byte raw diffs (CRLF phantoms under
  `core.autocrlf=true`) except beyond23's `conductor/tracks.md`, preserved here.
