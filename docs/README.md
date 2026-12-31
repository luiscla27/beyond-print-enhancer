# `docs/` — map of this tree

Versioned, durable documentation for the extension itself. Refactored 2026-12-31 under conductor
track `repo_history_cleanup_20261231` (kebab-case names, content-type folders). Agent working
state (track specs, plans, issue cards) does NOT live here — see `conductor/` and `temp/`.

## Folders

- **`runbooks/`** — step-by-step procedures anyone can re-run.
  - `runbooks/video-walkthrough.md` — produce the Playwright walkthrough video (`npm run test:e2e:video`).
- **`consultations/`** — consultation and review records with an external reviewer, kept as decisions-of-record.
  - `consultations/agy-neon-xhigh-20261130.md` — AGY Neon xhigh consultation record (product_consult track).
- **`records/`** — dated close-out records of completed missions/drains.
  - `records/backlog-drain-20261227/` — the 2026-12-27 backlog drain: disposition record, drain
    record, evidence index, operator delegation, and per-issue evidence.
- **`governance/`** — modelstack/fleet governance artifacts this project owns.
  - `governance/msf-482-ceo-mission-unattended-filing.md` — MSF-482 delivery record.
  - `governance/odr-20261110-master-nov04-integration-ref.md` — ODR-20261110 integration reference.
  - `governance/msf_live_attestations.jsonl` — live relay-attestation ledger.
  - `governance/msf_restamp_receipt_20260924.json` — receipt of the 2026-09-24 framework re-stamp.

## Naming convention

Kebab-case file names; a dated artifact carries its `YYYYMMDD` suffix or date segment. One folder
per content type; a multi-file mission record gets its own dated folder under `records/`.
