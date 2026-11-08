# Candidate D — Full 88-spec browser matrix as AC-6's evidence (REJECTED)

## What it would be

Run the whole browser e2e matrix (`npm run test:e2e` / `scripts/browser_gate.js`) and cite its aggregate
pass count as "all BEYOND ACs measured" evidence.

## Why it is rejected

- **It is not this card's evidence.** 88 spec files boot a real Chromium against the live demo sheet
  (`test/browser_e2e/_helpers/dom.js` `DEMO_URL`, `launchExtensionContext`). Their pass counts prove the
  product is healthy; they prove nothing extra about BEYOND-14's four criteria that the targeted run does
  not already prove, and this Manager cannot adjudicate the 83 specs it does not own.
- **It burns the shared host.** Eleven sibling Managers run e2e in parallel worktrees against the same
  demo document. A multi-hour, 88-file run is the single most disruptive thing this Manager could do to
  the fleet, for the least marginal evidence.
- **Flake surface dominates signal.** Third-party network, live sheet markup and per-boot profile
  cleanup mean a full-matrix run's failures are mostly *not* BEYOND-14's. Diagnosing them would spend
  this Manager's lane budget on other Managers' territory.
- **The track's own plan already scopes e2e per AC.** `plan.md` Phase 3.1 asks for the guard suite; the
  *targeted* rendering of "e2e" (the BEYOND-14 spec file plus its gate selection) is what this card owns
  and what `verification.md` reports, with the full-matrix run explicitly recorded as **not run** and why.

## What is kept instead

`npm run lint` + the whole unit suite (`mocha --recursive test/unit test/e2e test/manifest.test.js` via
`npm test`'s command line) + the BEYOND-14 e2e file twice (whole file, then `--grep "G-PERSIST"`). That
is AC-5 discharged with commands and counts, and it is honest about the boundary.

## Verdict

**REJECTED** — recall condition in `counterfactual_ledger.md` C2.
