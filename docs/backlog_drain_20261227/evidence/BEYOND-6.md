# Evidence record — BEYOND-6

**Disposition:** DISCARD (tracker resolution `No Action`)
**Card:** TWO governance declarations make every stamped delivery ambiguous

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `governance.yaml` | 5113 B | `80871df6c5713cc99d81778cb4dfc00545c233f1a7638aaea8da2c89ccbabdfe` | 0 |

**Measured probes:**

- ls -la governance.yaml vendor/governance.yaml -> root present (5113 B), vendor absent
- grep -n ^governance governance.yaml -> :29 governance: enforced

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
