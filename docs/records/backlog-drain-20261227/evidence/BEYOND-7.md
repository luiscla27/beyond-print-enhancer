# Evidence record — BEYOND-7

**Disposition:** DISCARD (tracker resolution `No Action`)
**Card:** neither vendor/ nor modelstack.lock is tracked, so a delivered unit lives only on disk

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `.gitignore` | 12498 B | `c4cf6c45b15d45f289dca39aa19ff7c7e6154396d368721d8c32b774f5428609` | 1 |
| `modelstack.lock` | 50406 B | `400526a306a986547bbe47e92805b50d398c18e25be8748af1fabcf3bd438f79` | 0 |

**Measured probes:**

- git check-ignore -q vendor -> exit 0 (ignored)
- git ls-files modelstack.lock -> 0 lines (untracked)

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
