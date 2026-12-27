# Evidence record — BEYOND-8

**Disposition:** CLOSE_AS_DONE (tracker resolution `Superseded`)
**Card:** audit every provider/model/fallback declaration in this tree

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `reasonix.toml` | 27017 B | `b72e6f9e7ccd93aa3e85a648df522a4c3941b2801ce0f65cc773ee4fd6981f51` | 0 |
| `vendor/relay/reasonix_proxy.py` | 42070 B | `1c6e8815144b6e78836cbaf367284a9c79223cf97e350b1a918e16c9c50301a7` | 0 |
| `vendor/prompts/iterations/rules.json` | 61308 B | `cde8d69b05d19a340f1011e047557e909bf5364939ae043c5078de47369bfa7b` | 0 |

**Measured probes:**

- one relay-routed provider block (px-dndb-flash @ 127.0.0.1:38116)
- python -c "import relay.reasonix_proxy" (vendor on sys.path) -> IMPORT OK, 524 symbols
- grep -n consult_fallback vendor/prompts/iterations/rules.json -> :14, :129, :130

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
