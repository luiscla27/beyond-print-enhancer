# Feature Video Walkthrough (Playwright)

Records a narrated-on-log tour of the extension running against the public demo sheet
(`https://www.dndbeyond.com/characters/151911403`).

## Run it

```bash
node scripts/run_video_walkthrough.js              # full tour, headed, records video
node scripts/run_video_walkthrough.js --headless   # CI / smoke: assertions only, no video
node scripts/run_video_walkthrough.js --section "Print output"
```

Or straight through Playwright:

```bash
npx playwright test test/video_walkthrough.spec.js --project=chromium --headed
```

No build step: the extension is loaded **unpacked from the project root** (`manifest.json` is
there), the same way the existing e2e harness loads it. First run only, if Chromium is missing:

```bash
npx playwright install chromium
```

## Output

`test-results/video-walkthrough/`

- `page@<hash>.webm` — the recording (1920×1080, VP9). The largest file is the tour; a small
  second one is the throwaway blank page.
- `trace.zip` — `npx playwright show-trace test-results/video-walkthrough/trace.zip`
- `NN-<step>.png` — one screenshot per section, so a still can be pulled without the video.

Both `test-results/` and `temp/walkthrough/` are gitignored: recordings are build artifacts.

## What the tour covers

| # | Section | Evidence it prints |
|---|---------|--------------------|
| 1 | Enhanced sheet | the control panel is live |
| 2 | Panel anatomy | PROPERTIES + CANVAS FILTERS bands expanded |
| 3 | Layer system | sections layer, shapes layer, 13 shape wrappers, 2 layer rows |
| 4 | LAYOUT tray | Layout Tools disclosure: Add Shape, Manage Compact, AI Arrange, AI Settings |
| 5 | Add a shape | wrapper count after the click |
| 6 | Manipulate a shape | real pointer drag across the wrapper |
| 7 | Canvas filters | 5 sliders in the band, then Reset All |
| 8 | High contrast | `hc-mode` on `<body>` toggled on and off |
| 9 | Undo | the history stack |
| 10 | Accessibility | gestures/shortcuts dialog + `aria-live` regions |
| 11 | Print output | the 6 `@media print` blocks, plus the sheet rendered with `emulateMedia({media:'print'})` |
| 12 | Persistence | Save to Browser → `chrome.storage.local` keys (`be.ui`, `beOnboardingHintDismissed`), then Export Settings |
| 13 | AI (BYOK) | with no key: both AI controls reported disabled *by design*; with a key: AI Settings + AI Arrange |
| 14 | Collapse / off / on | panel minimized, enhancer turned off for the page, then restored |
| 15 | Final sheet | end state |

## Selectors are measured, not guessed

An early draft drove invented IDs (`#penh-*`) and stalled for eight seconds per step. The real
affordances were dumped from a live page and pinned in `temp/walkthrough/panel_inventory.json`:

```
#print-enhance-controls                    whole panel
#be-ctl-tray-layout-head / -advanced       LAYOUT tray + its "More" disclosure (hidden until opened)
  #be-btn-add-shape, #be-btn-ai-arrange, #be-btn-ai-settings
#be-ctl-tray-output-head / -advanced       OUTPUT tray + "More"
  #be-btn-print, #be-btn-print-settings, #be-btn-high-contrast, #be-btn-undo
  #be-btn-export-settings, #be-btn-import-settings, #be-btn-undo-history
#be-ctl-band-properties-head               PROPERTIES band
#be-ctl-band-filters-head                  CANVAS FILTERS band (5 range inputs, #be-reset-all-filters)
```

Two properties of that DOM drive the whole harness:

- **The heads are toggles, and LAYOUT/OUTPUT start EXPANDED.** An unconditional click collapses
  them and hides every control inside — that is what made High Contrast, Undo and Save to Browser
  unreachable at first. `ensureExpanded()` reads `aria-expanded` and only clicks on `false`, so
  every step is idempotent regardless of what ran before.
- **Some controls are behind a per-tray "More" disclosure** (`#be-btn-add-shape` and both AI
  buttons are inside `#be-ctl-tray-layout-advanced`, hidden until `.be-ctl-tray-more` is opened).

## Why the tour never fails on a missing control

Every step runs through `tryStep(label, fn)` and every click through `tap()`, which:

1. dismisses the enhancer's own overlays in-page (`#be-onboarding-hint`, modals), then
2. takes the first **visible** match, tries a real pointer click, and on interception falls back
   to an in-page `el.click()` — still the extension's own handler, so the tour keeps moving.

A step that cannot complete is logged (`⊘ skipped — <reason>`) and the recording continues. This
is a demo, not a gate: a missing affordance should be visible in the video and in the log, never a
stalled run. Add real assertions only where the section is meant to be a gate.

## BYOK (AI) sections

AI Arrange and AI Settings are gated on a stored key. With none, the tour reports the controls as
disabled by design instead of pretending to demo them.

The tour reads the credential's real store key, `be.ai.key` (`js/ai_settings.js:68`,
`AI_KEY_STORE_KEY`); the safe settings record is `be.ai` and never holds the key. To record the AI
sections for real, configure the key once through the extension's own **AI Settings** dialog and
re-run — the tour then detects it and drives both AI sections.

## Re-measuring the DOM

If the panel changes, regenerate the inventory instead of editing selectors by hand. Both probes
are **untracked scratch** under the gitignored `temp/walkthrough/` (they are not part of the test
suite); re-create them from this description if that directory is gone:

- `probe_ui.js` — dumps every `[id]` starting `be-`/`print-enhance-`, plus buttons, inputs, band
  heads and `aria-live` regions → `ui_inventory.json`
- `probe_panel.js` — walks the panel's DOM tree with computed visibility and `aria-expanded`, which
  is what exposes the two rules above → `panel_inventory.json`

`verify_artifacts.js` in the same directory checks the recording is real: every PNG must be
1920×1080 and non-trivial, and five decoded video frames must hash differently (a frozen recording
repeats one hash).
