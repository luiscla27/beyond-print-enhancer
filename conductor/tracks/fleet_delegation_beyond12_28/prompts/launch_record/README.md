# Fleet launch record — the 12 Manager prompts (harvested before worktree removal)

Phase 5.5 removes the 12 fleet worktrees. Their Manager launch prompts were UNTRACKED
files that existed only inside those worktrees, so removing the worktrees would have
destroyed the fleet's only record of what each Manager was actually told. This folder
is that record, harvested byte-for-byte (`cp`, not retyped) on 2026-11-10 before the
removal, and committed so it survives the worktrees.

## What is here

- `beyond12/ … beyond27/manager_M-<n>_prompt.md` — the per-Manager prompt as launched
  (one per issue: M-12…M-15, M-20…M-27). This is the "which issue/ACs/budget/job"
- `beyond12/ … beyond27/manager_beyond<n>_prompt.md` — the earlier orchestrator-template
  copy each worktree also carried (its header still says "Orchestrator prompt" and its
  §1 still describes the Orchestrator role; measured: M-13's two files are byte-identical,
  which is why the pair reads as one document for most Managers)
- `manager_M-12_prompt_as_launched_in_all_11_worktrees.md` — the one file that was NOT
  per-issue: in all 11 non-M-12 worktrees `manager_M-12_prompt.md` is the SAME bytes
  (md5 `2f87b242…`, measured over all 12). It is kept once here rather than 11 times.
  It differs from the M-12 bytes committed at HEAD (`7c1d2784…`): the launched copy is
  the M-12-instantiated text, the committed one is the orchestrator template it was
  derived from. Both survive; neither is overwritten by the other.

## What is NOT here

- The prompts are recorded AS LAUNCHED, not corrected. Where a prompt says something the
  run contradicted (e.g. RUN 2's `--max-steps 0` relaunch, which the prompt's own text
  predates), the measured record is `conductor/tracks.md` and `verification.md`, not this
  folder. No file here was edited.
- These prompts are NOT part of any AC's evidence. They are provenance for the fleet
  delegation act (Phase 5.5/5.6), and nothing in the healed evidence manifests cites them.

## Verification performed at harvest time

- 24 files copied (12 issues × M-prompt + template copy) + 1 shared M-12 copy = 25 files.
- `cmp` against the worktree originals: IDENTICAL (spot-checked beyond13 and beyond27 in
  full, and every copy's md5 was taken from the source path, not from the destination).
- `beyond12`'s pair is included even though `beyond12`'s copies match its own HEAD: it is
  the same directory shape as the other 11, so the folder reads uniformly.
