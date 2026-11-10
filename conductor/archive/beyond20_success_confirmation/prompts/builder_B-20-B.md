# Builder unit U2 (B-20-B) — BEYOND-20 P-AC-5

You are Builder B-20-B in the git worktree `C:/luiscla27/projects/dndbeyond-printenhance-beyond20`.
Manager M-20 owns the track; you implement ONE unit and do NOT commit.

## The sealed contract (do not re-scope it)

Read first: `conductor/tracks/beyond20_success_confirmation/spec.md` §6.2 (P-AC-5) and
`conductor/tracks/beyond20_success_confirmation/deliberation/candidate_a_state_tokened_confirmation.md`
§"A2". Then read `js/persistence.js` (`handleSavePC`) and `test/unit/persistence.test.js`
(describe "feature_07_persistence — handleSaveBrowser & handleSavePC").

## What to build

The certified class for this half is the sealed judge's sentence *"No visible download progress or
download-success confirmation appears."* (`P-AC-5` owns the **success confirmation** half ONLY; the
in-flight/progress half belongs to BEYOND-19 and is NOT yours — do not add a marker).

`js/persistence.js` computes the filename and then throws it away:

```js
const filename = `ddb-layout-${new Date().toISOString().split("T")[0]}.json`;
...
window.showFeedback("Download started!");
```

Change the success confirmation so it NAMES the artifact — the filename plus the payload size the
product is actually handing to the browser, e.g.

```
Download started: ddb-layout-2026-11-07.json (12 KB).
```

Rules for the copy:

- Keep the literal `Download started` at the start (an existing unit case asserts
  `/Download started/`, and that case must keep passing unchanged).
- Size from the payload string you already have (`data.length` bytes) formatted as `B` under 1 KB and
  `KB` (one decimal, or a whole number when exact) above; do not invent precision.
- The filename shown must be the SAME `filename` value used for `a.download` — derive it once, do not
  compute it twice.
- Raise it as the same kind it already is (info, i.e. no type argument). Do NOT change the toast kind:
  the browser-save toast's `info` kind is pinned by live e2e assertions and is out of scope.
- Leave the failure paths byte-identical in behaviour (`"Could not read the current layout — nothing was
  downloaded."` and `"Download failed — showing the layout data instead."`).

## Tests (RED first — not optional)

In `test/unit/persistence.test.js`, append ONE case named for P-AC-5 that fails against the current code:
the download success toast must contain the exact filename used for `a.download` (`/ddb-layout-\d{4}-\d{2}-\d{2}\.json/`)
and a size token (`/\d+(\.\d+)?\s?(B|KB)/`), and it must still match `/Download started/`. Assert against
the captured toast list the file already builds (`window.showFeedback = (msg, type) => toasts.push(...)`).
Do not weaken or edit the existing cases.

Run and report BOTH, with exit codes and counts:

```
npx mocha test/unit/persistence.test.js --reporter dot
npx eslint js/persistence.js test/unit/persistence.test.js
```

## Hard constraints

- Touch ONLY: `js/persistence.js`, `test/unit/persistence.test.js`.
- Do NOT touch `js/ai_settings.js`, `js/ui_theme.js`, or `test/unit/byok_ai_settings.test.js` — another
  Builder owns those files right now.
- Do NOT commit, do NOT push, do NOT create branches. Leave the worktree changes in place.
- Do NOT write any MD file in `conductor/`.

## Deliverable

Write `temp/fleet/builder_B-20-B_report.md` (this one file only) with: the RED evidence (the failing case
output before the fix), the GREEN output (command + counts), the exact file:line of each edit, and any
deviation from this prompt with its reason. Then stop.
