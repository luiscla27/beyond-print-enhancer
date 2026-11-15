# Phase 1 — Visual charter (the mandatory visual seat, one of the three)

**Track**: `direct_manipulation_improvement_20261103`
**Phase**: 1 — Cluster B (Drop Targeting)
**Run**: 2026-11-15
**Reviewer**: `scripts/drag_ux_visual_gate.py` → MiniMax M3 (the project's documented Muse vision
fallback), hard-to-please posture stated in the brief: scores may NOT be raised unless the acceptance
criteria are met in the frame's pixels.

The phase touched a VISUAL surface (an on-sheet overlay + ghost styling), so the conductor protocol
makes this charter mandatory and counts it as one of the three attacks.

## Frames, and how they were measured

`probes/capture_drop_targeting.js` (COMMITTED here — the run was executed from a
`temp/scratch/` copy, which is why the record does not rest on that copy) boots the real demo sheet with the unpacked MV3 extension
(the same `launchExtensionContext` / `bootPage` path the browser specs use), drives raw pointer
sequences, and records the engine's measured state at capture time
(`probes/visual_measurements.json`, committed):

- valid frame — indicator class `be-drop-zone-valid`, fill `rgba(198,161,91,0.15)`, border
  `2px solid rgb(198,161,91)`, box 224x176 on the target section; ghost border `rgb(198,161,91)`
- invalid frame — indicator class `be-drop-zone-invalid`, fill `rgba(198,74,74,0.15)`, border
  `2px dashed rgb(198,74,74)`; ghost border `rgb(198,74,74)`
- cleanup frames — post-drop and post-cancel captures of the same region

1:1 crops of each measured box were sent (never a downscaled collage) so the reviewer judged real
pixels.

## Verdicts

| Frame | Questions | Verdict |
|---|---|---|
| 1 — VALID | `F1-1` gold frame visible · `F1-2` solid (not dashed) · `F1-3` gold-tinted fill distinguishable from the page · `F1-4` shadow lifts the overlay · `F1-5` reads as "you may drop here" | **all MET → FRAME 1 PASS** |
| 2 — INVALID | `F2-1` red frame visible · `F2-2` visibly DASHED · `F2-3` hue distinct from gold · `F2-4` distinguishable from the valid state without text · `F2-5` no reason to mistake it for an idle border | **all MET → FRAME 2 PASS** |
| 3 — CLEANUP | `F3-1` no gold/red frame and no floating duplicate after drop · `F3-2` section in a plausible resting slot · `F3-3` gold treatment gone · `F3-4` no frame after cancel · `F3-5` no drag-in-progress residue | **all MET → FRAME 3 PASS** |

Reviewer's own pixel language, quoted so the verdict is checkable:

- Frame 1: *"A continuous muted-gold frame is visible around the large pale central overlay"*,
  *"unbroken solid line with no dash gaps"*, *"warm cream/gold wash, clearly lighter than the dark
  brown page"*.
- Frame 2: *"The visible left and bottom frame edges are clearly segmented into red dashes with gaps
  rather than forming continuous lines"*, *"crimson-red, visibly distinct in hue from the warm
  gold/amber browser chrome"*.
- Frame 3: *"no transient gold/red targeting frame, contrasting wash, or floating duplicate"*,
  *"no orphaned overlay, floating copy, or visible drag-in-progress residue"*.

**VISUAL CHARTER (Phase 1, Cluster B): PASS.**

## The two FAILED captures before this one — recorded, because a gate is only honest if its misses count

1. The first collage (a `temp/scratch/` artifact, not retained — see `CITATION REPAIRED` below)
   → **VISUAL CHARTER: FAIL**. The reviewer was right:
   the gold frame had been captured with the indicator below the viewport fold and the red frame with
   the pointer at (5200,5200) — 5000px off-screen. Nothing to see, so nothing to pass.
2. A 1:1-crop retry still placed the invalid indicator off the right viewport edge (crop clipped to
   143px of a 224px box).

The defect was in the CAPTURE, not the feature: `measurements.json` from the third run shows every
asserted element inside 1280x720. The rule this leaves behind — *a captured frame is not evidence until
the element under test is inside it, proven by a measured bounding box* — is why the third capture
records the boxes rather than trusting the screenshot.

## Provider

`provider=MiniMax-M3` (vision). The text charters ran on `muse`; the two-provider target is not
satisfied and is recorded as a NAMED LIMITATION in `phase4_verification.md`.

## CITATION REPAIRED

The run itself was executed from a `temp/scratch/` working copy, which is deleted as soon as it has
been used — so every artifact this record rests on has been copied into this track folder:

- `probes/capture_drop_targeting.js` — the capture script (the only version whose measured boxes are
  quoted above; the two FAILED attempts were earlier revisions of the same script, not retained)
- `probes/visual_measurements.json` — the measured boxes/classes/colours at capture time
- `probes/visual_brief_1_valid.md`, `…_2_invalid.md`, `…_3_cleanup.md` — the exact briefs the reviewer
  answered
- The reviewer's raw verdicts are NOT retained (they were scratch outputs); the verdicts quoted above
  are the reviewer's own sentences, and the PASS/FAIL lines are the ones it emitted.
