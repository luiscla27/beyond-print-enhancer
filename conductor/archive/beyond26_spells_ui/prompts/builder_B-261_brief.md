# Builder brief — B-261 (unit U2+U3, BEYOND-26 / track beyond26_spells_ui)

You are an EXTERNAL Builder for Manager M-26. Work ONLY inside
`C:\luiscla27\projects\dndbeyond-printenhance-beyond26`. Do not commit. Do not push.

## The card you are closing (verbatim)

BEYOND-26 — *“Spells UI: the spell Details affordance and the SPELLS tab/rows are never
demonstrated.”* Card body ask: **“Add e2e coverage that opens the SPELLS tab, shows spell rows, and
exercises Details.”**

Card acceptance criteria:
1. The defect class is **reproduced or confirmed implemented-absent by the project's own
   e2e/in-product verification** (the judge record is filing evidence, not closure evidence).
2. **Closure evidence is attached** (screenshot, e2e result, or build artifact) demonstrating the
   affordance.

## Measured page truth (2026-11-08, this machine — do NOT re-derive, use it)

Probe of `https://www.dndbeyond.com/characters/151911403` with the production injection list:

| phase | `.ct-spells-spell` rows | rows visible | `.be-spell-details-button` | visible buttons | `#print-layout-wrapper` |
|---|---|---|---|---|---|
| BEFORE injection (host sheet only) | **0** | 0 | 0 | 0 | absent |
| AFTER injection (extension booted) | **24** | 24 | 24 | **0** (`display:none`) | present |

- The host renders **zero** spell rows until the SPELLS tab is opened → that is the card's defect
  class, reproduced in-product.
- The SPELLS tab button exists before injection: exactly **1**, selector
  `button[data-testid="SPELLS"]`, class `styles_tabButton__wvSLf`, **no** `aria-selected` attribute.
- The product opens the tab itself at boot: `js/boot.js:109` → `injectClonesIntoSpellsView()`
  (`js/main.js:1183`) → `navToSection("Spells")` (`js/main.js:299`). Afterwards the DDB nav is
  hidden, so post-boot tab state is NOT observable via `aria-selected` — use ROW VISIBILITY as the
  functional meaning of "the SPELLS tab is open".
- `.be-spell-details-button` is `display:none` until `.ct-spells-spell:hover`
  (`js/print_styles.js:405-422`). Presence ≠ demonstrable: that is why the existing spec
  (`test/browser_e2e/spell_detail_sections.spec.js`, measured 4/4 green, 2 m) proves nothing about
  the affordance — it `click()`s hidden buttons programmatically.

## Deliverable 1 — `test/browser_e2e/spells_tab_details_flow.spec.js`

A demonstration spec, ONE page instance, TWO measured phases (no product code changes). Keep 4–5
`it()` cases; each case that needs a page boots its own via the helpers (the harness rule is ONE
spec file per mocha process; a fresh page per case is fine and is what the existing specs do).

Harness API (`require("./_helpers.js")` — do NOT reimplement):
`DEMO_URL`, `READY_SELECTOR`, `FILES`, `launchExtensionContext()`, `serviceWorkerOf(ctx)`,
`bootPage(ctx)`. Injection without `bootPage` (you need the pre-injection phase):
`const sw = await serviceWorkerOf(ctx); await sw.evaluate(async ({files}) => { const tabs = await chrome.tabs.query({}); const tab = tabs.filter(t => t.url && t.url.includes("dndbeyond.com/characters/")).pop() || tabs[0]; await chrome.scripting.executeScript({target:{tabId: tab.id}, files}); return {ok:true}; }, {files: FILES});`
then `page.waitForSelector(READY_SELECTOR, {timeout:60000})`, `page.waitForFunction(() => document.querySelectorAll(".be-more-options-button").length > 0, {timeout:60000})`, `page.waitForTimeout(2500)`.
Navigate: `page.goto(DEMO_URL, {waitUntil:"domcontentloaded", timeout:90000})`, `await page.waitForTimeout(4000)`, then dismiss the Ketch consent banner exactly as `bootPage` does (`#lanyard_root button` whose text/aria-label is "Accept All"), `await page.waitForTimeout(1500)`.

Required cases and the assertions they must carry (assert the MEASURED numbers above; a helper that
returns `{rowTotal, rowVisible, detailsTotal, detailsVisible}` from one `page.evaluate` keeps it terse;
visibility = `rect.width > 2 && rect.height > 2 && getComputedStyle(el).display !== "none"`):

1. **"the host sheet has a SPELLS tab and shows no spell rows until that tab is opened"** —
   pre-injection arm. `button[data-testid="SPELLS"]` count === 1; `.ct-spells-spell` count === 0;
   `.be-spell-details-button` count === 0; `#print-layout-wrapper` absent. (This is card AC #1.)
2. **"after the extension boots the SPELLS view is open and rows are VISIBLE"** — post-injection arm
   on the SAME page. `rowTotal >= 5`, `rowVisible === rowTotal`, every row inside
   `#print-layout-wrapper`, and the first row's `.ct-spells-spell__label` text is non-empty.
3. **"the Details affordance is armed on every row but is only VISIBLE on hover"** — post-injection.
   `detailsTotal === rowTotal` and `detailsVisible === 0` before hovering (the `display:none` truth),
   then `await page.locator(".ct-spells-spell").first().hover()` and assert the FIRST row's button is
   visible (`display:block`, rect > 0) while a NON-hovered row's button is still invisible. Message
   must name both counts.
4. **"a user click on the visible Details button opens that spell's detail section"** — post-injection:
   hover row N (pick the first row whose label is non-empty), read the row label, get the button's
   bounding rect, `page.mouse.click(cx, cy)`, then
   `page.waitForFunction(() => document.querySelectorAll(".be-spell-detail").length > 0, {timeout:25000})`.
   Assert: exactly one `.be-spell-detail`; its wrapper `.be-section-wrapper` has class
   `be-spell-detail-wrapper`; the wrapper's `dataset.title` === the clicked row's label; the section
   is inside `#print-enhance-sections-layer`; and the body is EITHER real spell text (contains
   "Level" and "Range", description length > 40) OR the product's named failure copy (one of
   "is not in this character" / "No character is open" / "failed.") together with a
   `.be-retry-button`. Never assert merely "something appeared".
5. **"clicking the same row's Details again does not duplicate the section"** — user path (hover →
   mouse click, not `el.click()`), then assert the `.be-spell-detail` count is unchanged.

Style: `"use strict"`, JSDoc header explaining WHY (the card's judge priced the absence from video
pixels; this spec is the in-repo falsifier), `this.timeout(900000)` in `describe`, close the context in
`after`, close each page in `finally`.

## Deliverable 2 — `test/browser_e2e/beyond26_spells_details_capture.spec.js`

Closure camera, skip unless `process.env.SPELL_SHOTS === "1"` (`if (!ENABLED) this.skip();` inside
`before` — follow `test/browser_e2e/beyond18_activation_overlay_capture.spec.js` exactly in shape).
Writes into `conductor/tracks/beyond26_spells_ui/artifacts/` (`fs.mkdirSync(..., {recursive:true})`),
three PNGs + one JSON record:

- `be26-01-host-tab-no-rows.png` — page BEFORE injection: the host sheet with the SPELLS tab present
  and no spell rows (the reproduced absence). Clip to the tab strip if the full viewport exceeds
  500 KB (`page.screenshot({clip})` using the measured rect of `button[data-testid="SPELLS"]`
  expanded by ~200 px around it); otherwise viewport shot.
- `be26-02-spells-rows-details-armed.png` — after boot, with the first spell row HOVERED so the
  "Details" button is visible in the pixels.
- `be26-03-details-open.png` — after the mouse click, the floating detail section rendered.
- `be26-measurements.json` — `{measuredUtc, demoUrl, pre:{rowTotal,rowVisible,detailsTotal,tabButtons}, post:{rowTotal,rowVisible,detailsTotal,detailsVisibleBeforeHover,detailsVisibleAfterHover,sectionTitle,bodyChars,outcome}}`.

Keep each PNG under 600 KB. Use `clip` on the row/section region where the full page would be huge.

## Hard constraints

- Touch ONLY the two spec files above plus the artifacts directory. NO changes under `js/`, `scripts/`,
  `manifest.json`, `conductor/tracks.md`, `test/unit/`, `test/e2e/`, and do NOT regenerate
  `test/browser_e2e/spec_inventory.json` (the Manager does that deliberately).
- Do NOT commit, do NOT `git add`, do NOT run `npm test`, do NOT run the full `test/browser_e2e`
  directory (one spec file per process only).
- No new MD files under any `temp/issues/`.

## Verification you must run (and paste the counts into your report)

```
npx eslint test/browser_e2e/spells_tab_details_flow.spec.js test/browser_e2e/beyond26_spells_details_capture.spec.js
npx mocha test/browser_e2e/spells_tab_details_flow.spec.js --timeout 900000
SPELL_SHOTS=1 npx mocha test/browser_e2e/beyond26_spells_details_capture.spec.js --timeout 900000
ls -la conductor/tracks/beyond26_spells_ui/artifacts
```

All of them must be green/present. If a case fails, fix YOUR spec (the product is not yours to
change); if a failure looks like a genuine product defect, STOP and record it in your report.

## Report (required, this is how the Manager prices your unit)

1. Write `temp/fleet/builder_B-261_report.md` with: the files you created, every command you ran with
   its exit code and counts, the measured JSON body from the camera run, and anything you could not
   demonstrate.
2. Append EXACTLY ONE line to `temp/fleet/builder_B-261_progress.jsonl`:
   `{"agent":"B-261","issue":"BEYOND-26","unit":"U2+U3","status":"done|failed","commands":[{"cmd":"...","exit":0,"counts":"4/4"}],"touched":["..."]}`
3. Your final chat message: a 10-line summary with the measured counts. No essays.
