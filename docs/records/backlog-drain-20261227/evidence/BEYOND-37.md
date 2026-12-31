# Evidence record — BEYOND-37

**Disposition:** DISCARD (tracker resolution `No Action`)
**Card:** MSF-318: three-level orchestration is the DEFAULT execution protocol for all MSF consumers

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `vendor/AGENTS.md` | 13397 B | `4b9be0d804ff9c04dabff343ddb168b3416e51de61d707cc104a09cd6ea5c889` | 0 |
| `vendor/tools/orchestrator/cli.py` | 14438 B | `009175806363c94ef9775af9e3038927f1913b559b2d3d38f366cff8e2f079bc` | 0 |

**Measured probes:**

- vendor/AGENTS.md carries THE ORCHESTRATOR MANDATE
- vendor/tools/orchestrator/ ships cli.py, monitor.py, state.py, verify_gates.py

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
