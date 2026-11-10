# Candidate K — what "guard suite green" means for this worktree (AC-5)

## The decision

AC-5 says "Guard suite green in worktree: `npm run lint` + unit + e2e". Measured facts about this
repo's suite, before choosing:

- `npm run lint` → `eslint js/ test/ scripts/` + two checker scripts. Minutes.
- Unit (`mocha --recursive test/unit`) → hundreds of cases, plus a **known pre-existing red baseline**
  recorded by the backlog sweep: `test/unit/input_budget_alignment.test.js` F4/F8 are red on a CLEAN
  tree (proven there by `git stash`). `npm test` therefore reads red for ANY session in this tree.
- `npm run test:e2e` → ~60 spec files, each booting a LIVE `dndbeyond.com` character sheet; the sweep's
  own measurements are 5–8 minutes for ONE spec file with 10–14 cases. The full browser suite is a
  multi-hour, network-dependent run.

## Options considered

**K1 — Run everything, wait as long as it takes.** Honest label, dishonest schedule: it blocks the
fleet for hours on a shared live site, and any host flake (the sweep measured `bootPage` 60 s
READY_SELECTOR timeouts under CPU contention) would read as a product failure.

**K2 — Lint + unit only; declare e2e "previously green".** Cheap, and rejects the AC's own text.

**K3 — Lint + full unit + the BEYOND-13 OWNING e2e specs, with the baseline pinned by measurement
(ADOPTED).**

- `npm run lint` — a real exit code.
- `npx mocha --recursive test/unit` — full suite; the pass/fail counts are recorded, and every failure
  is diffed against the pre-existing baseline. A red that is IN the baseline is recorded as such with
  its case names; a red NOT in the baseline fails AC-5.
- Owning e2e, one spec per mocha process (the sweep's measured rule — `reinject()` breaks if two specs
  share a process):
  - `test/browser_e2e/byok_relay.spec.js` (B-AC-1),
  - the NEW `test/browser_e2e/ai_network_retry.spec.js` (B-AC-2/3/4),
  - `test/browser_e2e/byok_arrange_roundtrip.spec.js` (regression: the arrange product path the retry
    wrapper sits on).

The residual risk (the other ~57 e2e specs are not run here) is recorded explicitly in
`verification.md` and in the final report, and named as the Orchestrator's Phase 5 duty — the fleet
plan already assigns collision-ordered integration with a guard run per landing.

## Rejected rivals + cost

- **K1**: cost = hours of shared-live-site exposure per worktree, ×11 worktrees, with a failure mode
  (host timeout) that looks like a product bug.
- **K2**: cost = AC-5 written as `[x]` on a suite that never ran; the exact claim style the track's own
  "command + count, never inference" rule forbids.
