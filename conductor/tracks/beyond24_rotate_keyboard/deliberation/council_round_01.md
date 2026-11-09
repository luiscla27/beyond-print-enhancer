# Council round 1 — BEYOND-24 witness shape (OSD, three model seats)

Run on this worktree BEFORE any file was written, with the shipped tool:

```
python vendor/tools/council/cli.py loop --no-breaker --max-rounds 1 \
  --subject "How to WITNESS BEYOND-24's rotate + keyboard-nudge round trips, and whether a witness
             that exposes a missing persist trigger licenses a product fix inside this track" \
  --issue @temp/scratch/beyond24_issue.md --proposal "..." --weak-point "..." \
  --constraint ... --evidence ... --tried ...
```

Roster (`python vendor/tools/council/cli.py seats`): `specialist gemini-3.8-flash@gemini`,
`consultant muse-spark-1.3-contributor@muse`, `analyst codex-exec-read-only@osd_codex_lane`; the
`breaker` seat (`gpt-5.6-luna-pro@nous`) has **no credential on this host** (`credential_missing`), so
the run was made with `--no-breaker` and the breaker cadence (every 3 rounds) was never due anyway.

Result: **round 1, `unanimous=False`** —

```
  blocker: specialist: extend (none)
  blocker: consultant: reject (proposed witness forces persistence via explicit
           persistLayoutNow/Save-to-Browser instead of the rotate gesture's own autosave path)
  blocker: analyst:    no position (no blocking fact named)
```

Transcripts: `temp/council/round-01-brief.md`, `round-01-specialist.answer.md`,
`round-01-consultant.answer.md`, `round-01-analyst.answer.md`, `state.json` (gitignored `temp/`; the
substantive content is reproduced below so this record stands on its own).

## The referee's proposal that was put to the council (verbatim, pre-round)

> ONE new browser spec `test/browser_e2e/rotate_nudge_roundtrip.spec.js` that witnesses BOTH round
> trips across a REAL page reload through the product's own persistence seam
> (`persistLayoutNow` / the real Save-to-Browser path), driven by real pointer and keyboard input; if
> the witness shows the rotate gesture never arms autosave, fix that trigger in `js/main.js` in the
> SAME track and record the RED→GREEN.

Weak point declared to the council:

> one spec for two features re-introduces the "one file, two subjects" objection that the BEYOND-14 and
> BEYOND-15 siblings each solved by splitting; and a PRODUCT fix inside a card titled a verification gap
> expands scope beyond witnessing.

## Seat 1 — specialist (`extend`)

> ### 1. Invariant: Orthogonal Test Isolation vs. Bundled Specs
> The proposal bundles two entirely different user interaction models — pointer-driven rotation snap
> and keyboard-driven nudge — into a single file. In robust e2e suites, tests must fail for exactly one
> architectural reason. Pointer interaction relies on coordinate math, drag thresholding, and
> mouseup/pointerup dispatch; keyboard nudge relies on focus state, keydown dispatch, and modifier
> flags (`shiftKey`). Bundling them creates shared setup baggage and obscures triage [...]. Furthermore,
> the codebase's precedent (BEYOND-14 and BEYOND-15) deliberately settled on single-subject spec files.
> [...] They must be two distinct specs:
> `test/browser_e2e/rotate_roundtrip.spec.js` and `test/browser_e2e/keyboard_nudge_roundtrip.spec.js`.
>
> ### 2. The Persistence Asymmetry and Product-Fix Licensing
> The measurements reveal an asymmetric implementation: `js/dnd.js:654` (`nudgeActiveWrapper`)
> explicitly calls `scheduleAutosave()`; `js/main.js:1655-1760` (rotate mouseup handler) pushes an undo
> record and displays feedback, but completely omits `scheduleAutosave()`. If an e2e test exercises a
> rotate round trip across a reload without manually invoking internal debug functions [...] the test
> will assert that the element retains its snapped rotation post-reload — and it will fail (RED),
> because rotation is never written to storage. Under the governing binding constraint "NO product-code
> change without a measured falsifier" [...] The failing `rotate_roundtrip.spec.js` is itself the
> requisite *measured falsifier*. Once that spec executes RED against the unpatched tree, patching
> `js/main.js` to invoke `scheduleAutosave()` on rotate mouseup is not scope creep — it is the direct
> and licensed remediation.
>
> **Recommended Extension** 1. Author two distinct specs [...]. 2. Regenerate `spec_inventory.json`
> with the documented split. 3. Use the failing `rotate_roundtrip.spec.js` as the measured falsifier
> that licenses adding `scheduleAutosave()` to the rotate handler in `js/main.js`.
>
> **Position:** extend · **Blocking fact:** none · **Would change my position if:** a run of
> `test/browser_e2e/rotate_roundtrip.spec.js` without calling `scheduleAutosave()` on rotate mouseup
> passes across a true reload using only local storage reads.

**Disposition: ACCEPTED in full.** Both findings are in the adopted candidate
(`candidate_a_two_specs_autosave_only.md`) and in `plan.md` Phase 2. The "would change my position if"
condition is exactly the GREEN the adopted plan must produce after the fix, so it is also this track's
own regression condition.

## Seat 2 — consultant (`reject`)

> The proposal blesses a witness that cannot fail for the defect it claims to hunt.
>
> Strongest objection: driving the round trip through an explicit `persistLayoutNow` / Save-to-Browser
> call bypasses the exact trigger under suspicion. Code reading already says rotate `mouseup` pushes
> undo + feedback with no `scheduleAutosave` while nudge does arm it. A spec that manually flushes
> before reload will stay GREEN even if rotate never autosaves in real use. That is not a round-trip
> witness, it is a storage-read check with the missing link shorted out.
>
> Failure mode nobody priced: false GREEN closure with silent data loss intact. User rotates, reloads
> before any other save-inducing action, rotation lost. BEYOND-24 closes as "witnessed" while the
> product still drops rotate state, and the pre-authorized same-track product fix then has no
> falsifier to justify it — violating the NO product-code change without a measured falsifier rule.
> Coupling both features in one file compounds it: one RED masks the other, no per-feature bisector,
> breaks per-AC unit accounting.
>
> **Position:** reject · **Blocking fact:** proposed witness forces persistence via explicit
> `persistLayoutNow`/Save-to-Browser instead of the rotate gesture's own autosave path · **Would change
> my position if:** separate rotate-only and nudge-only real-reload runs with zero explicit save show
> nudge survives and rotate is lost in console plus pixel output.

**Disposition: ACCEPTED — the objection was correct and the plan changed.** The two specs call **no**
save seam (`persistLayoutNow`, `saveBrowserProbe`, `handleSaveBrowser`, `scanLayout` are all absent
from them); the only writer of the record is the gesture's own autosave. The consultant's "would change
my position if" condition is the exact pre-fix run this track captures as its falsifier (rotate RED,
nudge GREEN, zero explicit saves) — recorded in `verification.md` with the run's counts.

## Seat 3 — analyst (`no position`)

The analyst returned no blocking fact and an empty answer file (0 lines) — recorded as such rather than
reconstructed. No claim of this track depends on it.

## What the round cost and what it bought

Two changes to the plan that the referee's own reasoning had not made:

1. **No explicit persistence call in either witness.** The draft would have gone GREEN for the wrong
   reason; the consultant named it and the tests were written without a save seam.
2. **Two files, not one.** The specialist's attribution argument is the same one the BEYOND-14 and
   BEYOND-15 tracks recorded in their own sibling specs' headers; following it keeps the suite
   consistent instead of locally expedient.

Round 2 was not run: every claim in the round-1 answers that a referee can measure was already measured
before the round (the six `page.reload` specs, the zero rotation/arrow-key matches, the
`grep -c scheduleAutosave` = 0 / = 1 asymmetry), and the remaining conditions ("would change my
position if") are predictions about runs that only exist after the fixes — i.e. they are the track's
verification, not a second argument. Recorded, rather than silently skipped.
