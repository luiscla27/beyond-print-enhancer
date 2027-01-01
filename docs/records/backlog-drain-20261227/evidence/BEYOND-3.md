# Evidence record — BEYOND-3

**Disposition:** CLOSE_AS_DONE (tracker resolution `Superseded`)
**Card:** muse-loop's consult_fallback.ladder names AGY as a rung with no recovery path

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `vendor/prompts/iterations/rules.json` | 61308 B | `cde8d69b05d19a340f1011e047557e909bf5364939ae043c5078de47369bfa7b` | 0 |
| `vendor/.reasonix/skills/muse-loop/SKILL.md` | 12784 B | `ce2be22300eb5f1897e9443cb0c9c43eaddfc00b1e867a96d138933fa2994e32` | 0 |

**Measured probes:**

- grep -c AGY vendor/.reasonix/skills/muse-loop/SKILL.md -> 0 (exit 1)
- rules.json:129-171 carries rule_id consult_fallback.ladder; :144 not_an_outage: HTTP 400/401/403

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
