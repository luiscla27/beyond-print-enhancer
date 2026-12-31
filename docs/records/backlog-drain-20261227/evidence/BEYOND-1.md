# Evidence record — BEYOND-1

**Disposition:** DISCARD (tracker resolution `No Action`)
**Card:** conductor tracks are versioned while LIVE, contradicting the operator's 'not versioned until archived' rule

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `vendor/.reasonix/skills/conductor-protocol.md` | 44534 B | `532c02c0f151774a7b04d69df0b89d88d5047fc9665b62b665461ec8daad6f76` | 0 |
| `governance.yaml` | 5113 B | `80871df6c5713cc99d81778cb4dfc00545c233f1a7638aaea8da2c89ccbabdfe` | 0 |

**Measured probes:**

- grep -c version vendor/.reasonix/skills/conductor-protocol.md -> 0 (exit 1)
- no vendor/.reasonix/skills/conductor-protocol/SKILL.md exists
- governance.yaml declares the stamped unit framework-owned (a local edit is drift)
- temp/youtrack-state/MSF.json (239 issues): no issue matches the class

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
