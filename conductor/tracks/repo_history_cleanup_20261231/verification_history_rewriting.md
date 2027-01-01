# Verification — history rewrite (Phase 5/6), delivered 2026-12-31

Operator go (verbatim): "Run re-write and push!! And regarding the images, exdel, purge and also
purge nanobanana output images" — recorded in `plan.md` Phase 5 and `metadata.json`
`operator_decisions`.

## What was rewritten

`master_nov04` only, via `git filter-repo` (a40bce548d2c) run in two scratch-clone passes:

1. `$TEMP/dnd_rewrite_20261231/clone3` (cloned at `47c8bc8c`, the pre-rewrite tip, so the untrack
   commits are inside the input):
   `--invert-paths` over `temp/ tools/ prompts/ test_z.js test_z2.js fleet_progress.jsonl
   test/absolute.html test/repro_issue.html
   conductor/archive/accessibility_rescore_20261112/orchestrator/
   scripts/relay_serving_identity.py scripts/idlegate_census_v2.py scripts/idlegate_events.py
   test/unit/idlegate_census.test.js demo/sc.png demo/sc-m.png sc.png sc-m.png nanobanana-output`
   → 375 commits (2 dropped: the `fleet_progress.jsonl`-only BEYOND-12 commits, verified by
   subject-diff).
2. Post-reset scan found `assets/sc.png` + `assets/sc-m.png` still in history (same captures,
   earlier location; no tracked consumers) → `$TEMP/dnd_rewrite_20261231/clone4` ran
   `--invert-paths --path assets/sc.png --path assets/sc-m.png` → **376 commits**, tip `731dbdcb`.

Branch moved with `git reset --hard` (the recorded plan command `git branch -f` is refused inside
the live worktree). Pushed: `git push -f origin master_nov04` → `+ 33bc886b…731dbdcb (forced update)`.

## Measurements

| Check | Command | Result |
|---|---|---|
| Purged paths in remote history | `git log --name-only FETCH_HEAD \| sort -u \| grep -cE "sc(-m)?\.png\|nanobanana\|^(temp/\|tools/\|prompts/\|test_z\.js\|test_z2\.js\|fleet_progress\.jsonl\|test/absolute\.html\|test/repro_issue\.html)"` after `git fetch origin master_nov04` | **0** |
| Content untouched | `git rev-parse HEAD^{tree}` local vs `FETCH_HEAD^{tree}` | both `ea76cfc6775c0e70…` (identical to pre-push tip tree) |
| Tags | on-lineage `v1.0 1.1.1 1.2.0 1.2.1 1.3.0 1.3.2 1.4.0 1.4.1 1.4.2` re-pointed from clone4 refs, force-pushed; each `git ls-tree -r refs/tags/<t>` purged-content count | **0 files** per tag |
| Rollback | `backup/pre-history-rewrite-20261231` → `47c8bc8c` | kept, untouched |
| Out of scope | `backup/flatten-preserve-20260914`, ~25 other local branches, off-lineage tags | not rewritten (operator scope) |
| Suite | `npm test` on the rewritten tree | 2503 passing / 3 failing — all 3 pre-existing (input-budget ×2, vendored_overlay layout); baseline 4th (`utility_telemetry` timeout) passed this run; **zero regressions** |
| Lint | `npm run lint` | exit 0 |

## Dispositions / accepted findings

- `filter-repo` `suboptimal-issues`: stale hash references surviving in commit MESSAGES (cosmetic,
  inherent to any purge) — accepted.
- Nothing was deleted from disk: `demo/sc*.png` and `nanobanana-output/` remain as working copies
  (scratch image copies additionally under `temp/scratch/purged-images-20261231/`); the go was a
  versioned-history purge.
- GitHub-side garbage (old commits) becomes unreachable but is purged from GitHub's network only
  by their own process (support request / time); the branch refs and tags no longer expose it.

## AC-7 / AC-8

- **AC-7 (history carries no purged paths):** PASS — remote scan 0 above.
- **AC-8 (operator gate + delivery):** PASS — verbatim go recorded 2026-12-31, force-push executed
  and re-verified against `origin/master_nov04`.
