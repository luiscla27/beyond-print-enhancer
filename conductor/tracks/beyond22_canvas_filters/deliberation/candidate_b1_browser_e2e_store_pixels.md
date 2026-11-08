# candidate_b1 — browser e2e spec: real extension, store read from the isolated world, pixels measured

**Mechanism:** `test/browser_e2e/canvas_filters_surface.spec.js`, on the existing harness
(`_helpers.js` → `launchExtensionContext` + `bootPage`). Each witness is a *command + a count*:

- open: `getBoundingClientRect` of the band and of each control, inside the panel's scrollport, after
  the product's own `scrollIntoView`; `aria-expanded`; visible-button count; a PNG artifact per case.
- greyscale / hue: the emitted custom properties on `documentElement` (`--be-full-filter`,
  `--be-decoration-filter`, `--be-hue-filter`, `--be-inv-hue-filter`) read back at each driven value,
  **plus** a colourfulness measurement over a cropped screenshot of the sheet, so the claim is about
  rendered pixels and not only about a string.
- defaults / reset / apply: the store itself, through the existing isolated-world probe
  `readGlobalFiltersProbe` (`window.__DDBStorage.getFilters()`), because the panel's source of truth is
  `chrome.storage` and `page.evaluate` cannot see the content script's world (measured: `window.Storage`
  reads `undefined` in MAIN).
- undo: the same three readings (chain, panel label/slider, store) before and after the dismiss gesture,
  which is what makes "restored exactly, wrote nothing" falsifiable.

**Why it is the only admissible witness:** it can FAIL, and it failed — the undo case is red on the
untouched tree (`grayscale(100%)` on the root, label `100%`, store `0`). A witness that has never been
red is not evidence.

**Cost:** a Chromium launch per run (~35-40 s measured for four cases in the scratch probe), and the
spec is the slowest of this track's gates.
