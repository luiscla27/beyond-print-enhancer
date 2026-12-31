# Evidence record — BEYOND-16

**Disposition:** CLOSE_AS_DONE (tracker resolution `Superseded`)
**Card:** your vendored relay could not import at all until the 2026-10-25 re-stamp, and the relay serving this project still runs the pre-stamp body

**Pin at the moment of measurement** (root `modelstack.lock`, read 2026-12-27):

- unit_revision `b40ea5754db7ce236ed562043e4de249afcc20f998467ceda804feb80dd9c576`
- framework_revision `3a1da914acd56f46866894996645d3f4afc146bb`
- catalog_revision `0c2a007d96e0`

**Cited artifacts, by digest** (the overlay `vendor/` and `reasonix.toml` / `modelstack.lock` are GITIGNORED in this PUBLIC project — `git ls-files` count in the last column — so the citation is anchored to this committed file + the digests, not to a commit that cannot exist):

| path | size | sha256 | tracked files |
|---|---|---|---|
| `vendor/relay/reasonix_proxy.py` | 42070 B | `1c6e8815144b6e78836cbaf367284a9c79223cf97e350b1a918e16c9c50301a7` | 0 |
| `modelstack.lock` | 50406 B | `400526a306a986547bbe47e92805b50d398c18e25be8748af1fabcf3bd438f79` | 0 |

**Measured probes:**

- python -c "import relay.reasonix_proxy" -> IMPORT OK, 524 symbols (2026-12-27)
- listener 127.0.0.1:38116 = PID 11380, started 2026-12-12 10:30:08, cmdline: telegram_orchestrator\vendor\relay\reasonix_proxy.py --project dndbeyond-printenhance
- that overlay's modelstack.lock reads unit b40ea5754db7 = the unit THIS project pins
- runtime identity stamps on live rows: the newest model_call_completed row (2026-12-27T19:05:22Z) reports catalog_revision 2026-12-07.1 = the revision this project's relay.model_catalog.load() reports
- pin advanced twice since the 2026-11-30 audit: modelstack.lock unit b40ea5754db7 / framework 3a1da914acd5 / catalog 0c2a007d96e0

**Recorded:** 2026-12-27 by the backlog-drain mission (`temp/backlog_drain_20261227/`). Append-only: later corrections are dated additions, never rewrites.
