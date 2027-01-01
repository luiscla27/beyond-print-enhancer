# Evidence record — BEYOND-4

**Disposition:** CLOSE_AS_DONE (tracker resolution `Superseded`)
**Card:** your deterministic verifier's verdicts are filed under the VERIFIER, not under the unit

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `vendor/youtrack/submit_evidence.py` | 13300 B | `8daecfba60b8bdb8300ff2600c94d21b179032cde5883450e69643f2c87caa7b` | 0 |
| `reasonix.toml` | 27017 B | `b72e6f9e7ccd93aa3e85a648df522a4c3941b2801ce0f65cc773ee4fd6981f51` | 0 |

**Measured probes:**

- grep -n role_verifier reasonix.toml -> reasonix.toml:207 role_verifier = "consultant-challenger"
- temp/youtrack-state/BEYOND.json carries 18 Done/Fixed issues

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
