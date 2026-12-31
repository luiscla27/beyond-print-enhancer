# Evidence record — BEYOND-2

**Disposition:** CLOSE_AS_DONE (tracker resolution `Superseded`)
**Card:** framework bump: the typed evaluator can finally be reached

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `vendor/contracts/evaluation.py` | 10842 B | `efb73b5cf8f508ee8b85103bc75b5839a83943983dae8b3c5ebc72209ddea6f2` | 0 |
| `vendor/contracts/typed_targets.py` | 45954 B | `28cfb4a10f3ffd0d5b7cb2eb32d46f2b5b360aab86bbf7dacb4bad53fa8ffd51` | 0 |
| `vendor/decision/__init__.py` | 62299 B | `14d27dde4f3be3b0d08513308c71591a410033f9c8c85fe9bdd75ab993e87b32` | 0 |

**Measured probes:**

- grep -rln typed_evaluator|TypedEvaluator vendor/ -> vendor/decision/__init__.py, vendor/osd/project_config.py, vendor/osd/tick.py, vendor/osd/worker.py
- modelstack.lock unit_revision advanced past the card's 17ad011ec42c

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
