# Evidence record — BEYOND-45

**Disposition:** CLOSE_AS_DONE (tracker resolution `Superseded`)
**Card:** housekeeping_guard.py is the PRE-authority body (3485 lines, zero youtrack references) while reasonix.toml:200 declares authority=tracker

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `vendor/housekeeping_guard.py` | 260360 B | `a0ff5ec4496c2dc6faa94b4827bcd84b2b945d0044e2c039d38b1768001e7f4a` | 0 |
| `reasonix.toml` | 27017 B | `b72e6f9e7ccd93aa3e85a648df522a4c3941b2801ce0f65cc773ee4fd6981f51` | 0 |
| `temp/youtrack-state/BEYOND.json` | 27770 B | `7819e7d8d13df371193a137f8c6d6e97668652a833cb464d32e247e6972d5f18` | 0 |

**Measured probes:**

- python vendor/housekeeping_guard.py check -> reads the tracker receipt and prints 'this project's issue authority is the tracker ([youtrack] authority = "tracker")'
- the body carries AUTHORITY_KEY, _declared_authority, _tracker_issue_debt, _check_issues

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
