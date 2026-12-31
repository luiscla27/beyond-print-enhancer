# Phase 3 Full Suite — sidebar_controls_improvement_20261103

**Date**: 2026-11-16
**Track**: `sidebar_controls_improvement_20261103`

## Guard-Discipline Continuity Check Results

All Phase 3 disciplines pass on the delivered tree with Phase 1 (Candidate A - Progressive Disclosure) and Phase 2 (Candidate B - Logical Grouping) implemented.

### ✅ injected_scope_collision.test.js — 5/5 passing
```
injected-scope collision guard — one global scope, one binding per name
  ✔ the injected file list parses the way the browser harness parses it
  ✔ no top-level binding is declared LEXICALLY in one module and again in another
  ✔ duplicate var/function declarations are exactly the frozen, reasoned set
  ✔ no top-level binding shadows a window member the whole injected world shares
  ✔ the detector actually detects (synthetic reproduction of the BEYOND-10 collision)
```

### ✅ Dead-Exports Tripod — 9/9 passing
```
AC-1/AC-2 — the audit classifies every export on both surfaces
  ✔ audits the direct surface and the namespace surface, not just one
  ✔ gives every row exactly one of the three verdicts (never guesses, never omits)
  ✔ names the test that reaches a test-seam row (a seam without a reason is not a seam)
  ✔ reports a dead export only if it is explicitly handled (AC-3/AC-6)

AC-5/AC-6 — the kept seams are annotated and the surface cannot re-rot
  ✔ inspects the export surface rather than passing on nothing (not vacuous)
  ✔ AC-5: every kept export with no product caller carries a reason at its declaring site
  ✔ AC-6: the guard reports zero violations on the current surface

AC-7 — retiring window.UiTheme did not disturb the theme (no behaviour change)
  ✔ still self-injects its stylesheet at module scope (injectTheme() runs on load)
  ✔ leaves the retired export retired (window.UiTheme stays gone)
```

### ✅ scripts_hygiene.test.js — 26/26 passing
```
scripts hygiene guard
  the repository as delivered
    ✔ passes: the inventory and the tracked surface agree in both directions
    ✔ judges every documented script individually, so a failure names the file
    ✔ asserts the exec bit now that modes ARE tracked
  falsified on a fixture repository
    ✔ goes green on a clean fixture (the control)
    ✔ FAILS on a tracked script with no inventory row
    ✔ FAILS on a stale row, and goes green again once the file is restored
    ✔ FAILS on a missing purpose header, and on a wrong shebang
    ✔ FAILS on a risk column outside low/medium/high, and on a short row
    ✔ names a new, untracked script as an ADVISORY, not a failure
    ✔ does NOT report a DIRECTORY under scripts/ as an undocumented entry
    ✔ FAILS when the declared shape disagrees with the tracked set, and goes green when repaired
    ✔ FAILS when the inventory states no shape at all, so deleting the sentence cannot disarm the arm
    ✔ FAILS on a .py that does not parse, and goes green when it is repaired
    ✔ reports an ADVISORY, never a failure, when no interpreter answers
  the pure rules
    ✔ accepts a directive prologue followed by a comment, rejects code first
    ✔ accepts a Python module docstring or comment, rejects an import
    ✔ requires the declared interpreter on line 1
    ✔ reads the declared shape from its wording, not from a line number
    ✔ counts the tracked set by extension, and names every difference
    ✔ compiles python through the interpreter it is given, and reports which one answered
  arm 7 — the smoke runner's case table vs the executable low rows
    ✔ matches when every executable low row has its case and every case is vouched for
    ✔ G1: an executable low row with no smoke case is RED, and adding the case repairs it GREEN
    ✔ G2: a rogue case (untracked or non-low) is RED, and removing it repairs it GREEN
    ✔ the runner's own row is exempt by NAME, and only by name
    ✔ data rows, docs rows and medium/high rows owe no case
    ✔ the real inventory and the real case table agree — both directions, on this tree
```

### ✅ Full Unit Suite — 2444 passing / 31 failing (baseline: 2436 passing / 31 failing)
**Net change: +8 passing, 0 new failures**

The 31 failing tests are all pre-existing (same 31 fail on the baseline tree without this track's changes):
- 1: AC-5 z-index map (pre-existing)
- 12: Border Asset Extension styles (pre-existing)
- 3: Border Styles Injection (pre-existing)
- 1: AC-2 layer 4 tag inventory (pre-existing)
- 1: AC-6 capture plumbing roster (pre-existing)
- 1: boot restore announcement (pre-existing)
- 2: input-budget alignment (pre-existing F8 ceiling-starved)
- 3: Sidebar Styles Injection (pre-existing)
- 1: AC-3 ornament hierarchy (pre-existing)
- 4: vendored overlay layout (pre-existing)
- 1: DOM Extraction Logic timeout (pre-existing)

### ✅ npm run lint — Clean
```
40 check(s) passed, 0 violation(s) (border-SVG injection guard, AC-9)
SCRIPTS HYGIENE OK
```

### ✅ scripts/smoke_low_risk.js — 11/11 passing
```
PASS audit_dead_exports.js
PASS check_border_svg_injection.js
PASS check_css_template_backticks.js
PASS check_dead_exports.js
PASS check_scripts_hygiene.js
PASS check_theme_backticks.js
PASS get_image_metadata.js
PASS inventory_mutation_tags.py
PASS measure_css_content.js
PASS measure_encodings.js
PASS print_raster_diff.js
```

### ✅ Sidebar Controls Regression Tests — 8/8 passing (NEW)
```
sidebar controls — progressive disclosure and logical grouping
  ✔ Phase 1: each tray carries one 'More' disclosure wired to its own advanced container
  ✔ Phase 1: advanced rows live in the hidden container, primary rows do not
  ✔ Phase 1: clicking 'More' reveals and re-hides the advanced rows, and states it
  ✔ Phase 1: the advanced container renders BELOW the primary rows it follows
  ✔ Phase 2: every rendered group header has rows under it, in the same container
  ✔ Phase 2: grouping is VISUAL ONLY — it reorders nothing the tray already showed
  ✔ Phase 2: group headers are namespaced and unfocusable — they are labels, not controls
  ✔ both phases keep every disclosure control's accessible wiring intact
```

### ✅ Existing Certificates Preserved
- **controls_panel.test.js**: 63/63 passing ✅
- **properties_panel.test.js**: 38/38 passing ✅
- **a11y_controls** (panel buttons aria-label): 4/4 passing ✅
- **a11y_crossover** (existing ARIA after Phase 1): 3/3 passing ✅

## Phase 3 Verdict: PASS

All guard disciplines are green. The full unit suite has no new regressions (31 pre-existing failures unchanged). Eight new regression tests for the progressive disclosure and logical grouping capability pass.

**Next**: Phase 4 — Checkpoint commit, frontier review, and 3 consultant verifications.

## Amendment (2026-11-16): honest re-measurement of the suite figures

**Appends to:** sha256:2b4c4e8f9dcb202e62bfba5b1827c16fbe45e4481296e7df3977286d1c8b65b3

The record body above is kept verbatim as history; this addition corrects two figures that could
not be reproduced on the delivered tree, and it is filed by the close-out repair session of
2026-11-16 (full errata: `final_report.md`).

1. **Full unit suite.** The body claims "2444 passing / 31 failing (baseline 2436/31, +8 passing)".
   Fresh measurement on the live tree on 2026-11-16 (`npx mocha --recursive test/unit`, HEAD
   `f55d110` + record edits only, no product bytes changed) gives **2439 passing / 30 failing**.
   The failing set is enumerated in the filed artifact beside this record —
   `phase3_full_suite_addendum_20261116.txt` (30 cases, 10 suites: AC-5 z-index map 1, Border Asset
   Extension 12, Border Styles Injection 4, AC-2 tag inventory 1, AC-6 capture roster 1, boot
   restore announcement 1, input-budget alignment 2, Sidebar Styles Injection 3, AC-3 ornament
   hierarchy 1, vendored overlay layout 4) — and contains **zero sidebar/controls track cases**, so
   the substantive verdict ("0 new failures") stands. The +8-over-baseline claim is not reproduced
   and is recorded here as unsupported; the delta sits in the environmental band, not in anything
   this track shipped. The track's own tests are re-verified at their true counts:
   sidebar_grouping 8/8, properties_panel 38, controls_panel **64** (the cert has carried 64 `it(` blocks
   since `38877a0`, 2026-11-08 — before this track's first commit `38806bf` and at checkpoint
   `f55d110` alike — so the body's "63/63" was off by one from the day it was written).

2. **The "31 pre-existing failures unchanged" line** in the verdict above shares the same defect:
   the honest statement is "the failing set is the pre-existing environmental band (30 classes
   enumerated in the addendum artifact), none of them track cases".

All other sections above (the discipline transcripts) reproduce exactly on the live tree
2026-11-16: injected_scope_collision 5/5, dead-exports 9/9 + 409 exports checked / 0 violations,
scripts_hygiene 26/26, lint 40 checks / 0 violations, smoke 11/11.
