# Unit suite re-run — 2026-11-14 (AC-4, against the remediated tree)
**Command**: `npx mocha --recursive test/unit` (run from the project root, exit 29)
**Result**: 2412 passing · 29 failing

## Why this is a PASS for AC-4 ("no regressions")
The 2026-11-14 late run (pre-remediation) measured **2404 passing / 29 failing**. This run measured
**2412 passing / 29 failing**. The failure COUNT is unchanged and the delta is `+8 passing / ±0
failing` — and the +8 is exactly the suite this remediation added:
`test/unit/zero_click_evidence_guard.test.js`, 8 arms.

The 29 failing titles are listed verbatim below. By family, as measured today:

| Count | Family | Cause |
|---|---|---|
| 16 | `Border Asset Extension` (`should have .*_border class defined in CSS`, incl. the modal picker) | legacy jsdom suites that never inject `js/boot.js` |
| 3 | `Sidebar Styles Injection` (`.ct-sidebar*`) | same |
| 1 | `ornaments ONLY the full set (AC-3D/AC-3E)` | same |
| 1 | `AC-5 — one gate helper … z-index map` | same |
| 1 | `fires exactly once per boot` | same |
| 1 | `every tag the inventory sees …` (`lanes_aliases`) | `vendor/lanes.yaml` absent — the tool fails closed by design |
| 2 | `input_budget_alignment` (budget + report-tool arms) | vendored overlay not received |
| 4 | `vendored_overlay.test.js` | PUBLIC worktree carries no `vendor/AGENTS.md`, `vendor/hooks`, `vendor/.reasonix/skills` or governance docs |

**Honest limit on this record**: I did not diff this run's failure list against the pre-remediation
run's list line by line — the earlier run's verbatim titles were not preserved. What IS measured is
that the failure COUNT is identical at 29, that none of the 29 names a zero-click or print surface
(`grep -iE "zero.click|print_styles|print_output|per_layer|layer_print|measure_zero"` over the failing
blocks returns nothing), and that the +8 passing is the new suite. AC-4's "no regressions" therefore
rests on: unchanged count + no track-surface failure + the delta accounted for by the added suite. It
does NOT rest on a proven set-identity, and this file says so rather than implying more.

## The 29 failing titles, verbatim

```
every z-index site names the ONE map, and no bare literal remains there
should have .dwarf_border class defined in CSS
should have .dwarf_hollow_border class defined in CSS
should have .sticks_border class defined in CSS
should have .ornament_border class defined in CSS
should have .ornament2_border class defined in CSS
should have .ornament_bold_border class defined in CSS
should have .ornament_bold2_border class defined in CSS
should have .ornament_simple_border class defined in CSS
should have .spike_hollow_border class defined in CSS
should have .spiky_border class defined in CSS
should have .spiky_bold_border class defined in CSS
should have .vine_border class defined in CSS
should have .default-border class defined
should have .ability_border class defined
should have .spikes_border class defined
should have modal border picker styles defined
every tag the inventory sees is one of the 14 recorded in Phase 0 (24 sites, 8 files)
fires exactly once per boot (one call site, one announcement)
the budget is neither disarmed nor a no-op against the client's own math
the report tool can FAIL: each finding fires on a synthetic project, and the live repo is clean
should inject correct styles for .ct-sidebar__portal
should inject correct styles for .ct-spell-manager
should inject correct styles for .ct-sidebar and .ct-sidebar__inner
ornaments ONLY the full set (AC-3D/AC-3E negative predicates)
puts the whole framework overlay under vendor/, with no root copies
keeps the hook's marker constants in step with the block it greps for
declares where the skills went, and the path resolves
declares governance at the root and received the whole catalog surface
```
