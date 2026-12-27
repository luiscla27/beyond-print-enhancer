# Evidence record — BEYOND-60

**Disposition:** CLOSE_AS_DONE (tracker resolution `Superseded`)
**Card:** [NEON #9] Rewrite G-CONTRAST to audit the real mounted extension DOM instead of synthetic markup

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `scripts/high_contrast_gcontrast.js` | 36440 B | `b8c8b0c9ab8e2d8c43c4c128cb1cdc816915676e633e0ce382078067c590da7f` | 1 |
| `scripts/release_gate.js` | 18811 B | `099406420d77b33464251c467cef4007b3d0fd5937fd2fbee0e6b4e10f631bc9` | 1 |
| `test/browser_e2e/high_contrast_accessibility.spec.js` | 20882 B | `0f03bc0e76898fa31a45e45a80b20a61f4aa650828d649ce049a89d60ec2fa7e` | 1 |

**Measured probes:**

- git log -1 -- scripts/high_contrast_gcontrast.js -> 1758ec177cb30415b27b7f8b22b4879a94a62b2b
- chromeMarkup() is gone (one hit, in the header comment); the gate boots the unpacked extension
- scripts/release_gate.js:90 adds high_contrast_accessibility.spec.js to DEFAULT_REQUIRED

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
