# Candidate D — which vehicle proves each state, and what does it cost

The card asks for three states to be *demonstrated*. A state is demonstrated only when a
command reports a count of the state itself, so the decision is which command.

## Measured constraints (commands run in this worktree, 2026-11-08, branch `beyond25_upload_lifecycle` off `a47f87a`)

| Probe | Command | Result |
|---|---|---|
| The unit vehicle already boots the picker | `npx mocha test/unit/custom_upload_flow.test.js --timeout 120000` | **6 passing** — jsdom, no browser, ~0.9 s |
| The e2e vehicle is viable HERE, not in theory | `npx mocha test/browser_e2e/custom_shapes_upload.spec.js --timeout 900000` | **5 passing (3m)** — real unpacked MV3 extension in Chromium, live demo sheet |
| Whole-e2e cost if it becomes the standing gate | `ls test/browser_e2e/*.spec.js \| wc -l` / `grep -h "  it(" test/browser_e2e/*.spec.js \| wc -l` | **88 spec files / 398 `it(` cases** → at the measured ~3 min per upload spec, a full e2e sweep is an hours-scale run, not a per-commit gate |
| Where the guard suite actually lives | `grep -n "\"test\"\|test:e2e" package.json` | `npm test` = smoke + `mocha test/unit test/e2e test/manifest.test.js` (**unit**); `npm run test:e2e` = the 88-file browser suite (separate, gated) |

## Options

- **D1 — jsdom unit for the whole machine + Playwright e2e on the unpacked extension for the three
  witnessed states + the standing guard suite.** The unit half can drive every edge, including the
  illegal ones (`cancelled → placed`), because the machine is a plain object; the e2e half is the
  only vehicle that can prove the state is *visible to a user* (a `data-upload-state` attribute on a
  node a human sees, produced by the real extension, not by a stub). *Adopted.*
- **D2 — unit only.** Cheap and complete on the transition table, but it proves the machine and not
  the demonstration: the card's finding is that the states were invisible in the shipped UI, and a
  jsdom run of the same file can be satisfied by markup no user ever receives (the harness evals the
  module itself). Rejected.
- **D3 — e2e only.** The strongest user-facing evidence, but it cannot honestly produce the illegal-
  transition rows (they are unobservable by a user by construction), and paying 3 min per iteration
  on a 398-case suite to iterate a state table is the wrong loop. Rejected.
- **D4 — screenshot/pixel diff of the status line.** Adds a vision-gated artefact for a string in an
  `aria-live` region; text is already machine-readable, so the pixels would be a second, weaker copy
  of the same claim. Rejected (no new information, real maintenance cost).

## Verdict

**ADOPTED D1.** Two vehicles, split by what each can witness: unit owns the *transition table*
(7 states, the legal edges, the rejected edges), e2e owns the *demonstration* (`selecting`,
`uploaded`, cancel-after-upload, and the post-close `placed` snapshot). Both counts are reported in
`verification.md`; neither is inferred from reading the other.

## Rejection cost

- D2: the card closes on a machine nobody can see — the exact inference the fleet rule forbids.
- D3: no honest vehicle for "illegal transitions are refused", and a 3-minute feedback loop for a
  table edit.
- D4: a pixel gate over a text node, i.e. cost without a new claim.
