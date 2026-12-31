# Evidence record — BEYOND-56

**Disposition:** CLOSE_AS_DONE (tracker resolution `Superseded`)
**Card:** [NEON #5] Fix the High Contrast specificity bug rendering Color Picker pale-on-gold (~1.1:1)

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `js/ui_theme.js` | 109714 B | `e7f58502c9bd99a73c6b87747345d872fdc8d6e529b7be240842b48984c46c98` | 1 |
| `js/controls.js` | 101929 B | `1239889118f58cde8fdc368ee0858dc325d2ff5c2dce836db7e2d14a8756a543` | 1 |
| `scripts/high_contrast_gcontrast.js` | 36440 B | `b8c8b0c9ab8e2d8c43c4c128cb1cdc816915676e633e0ce382078067c590da7f` | 1 |
| `test/unit/accessibility/contrast.test.js` | 29930 B | `6fa9942744e0b1011e10868af26bf27e0ac9d3fb213e51896a63ecbc14561a6f` | 1 |

**Measured probes:**

- git log -1 -- scripts/high_contrast_gcontrast.js -> 1758ec177cb30415b27b7f8b22b4879a94a62b2b (2026-12-01)
- b22698a9 fixes the contrast test expectations

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
