# candidate_c_be_ui_record.md — one `be.ui` preference record resolved at call time

**Mechanism:** persist the toggle as the object `{ highContrast: boolean }` under
`chrome.storage.local` key `be.ui`, write the host-origin `localStorage` key
`ddbPrintEnhancer.highContrast` alongside it, and resolve BOTH at call time through the seam
`hintStore()` already established in `js/controls.js` — never at parse time.

**Decision-bearing difference:** the record is scoped to chrome APPEARANCE (`be.ui`) instead of living
in a general preference bag, and it is an OBJECT rather than a bare boolean. The next appearance
preference is then a field, not a key migration, and the namespace mirrors the only durable precedent
in this codebase, `be.ai` in `js/ai_settings.js`.

## Read-through rule, transcribed rather than invented

The subtle half of this candidate is what an EMPTY answer means. A store that answers successfully
and empty is not evidence that the user never chose: it is the normal state of every user who toggled
the mode while `chrome.storage` was unavailable, and of every user who never opened the panel at all.
So an empty `be.ui` falls through to the host-origin key instead of ending the lookup, and only an
empty BOTH means "no choice was made" — which is the single case where the OS preference decides.

This is the rule `hintDismissed()` already documents; the candidate adopts it rather than inventing a
second convention for the same problem.

## Why the alternatives lose

- **A bare `localStorage` key only.** This is the pre-Phase-3 pattern. It loses because the `storage`
  permission exists now (granted with BEYOND-19's Phase 3) and a permission change or revocation would
  silently reset the user's choice — exactly the rot the `hintStore()` comment records from the
  previous round.
- **A `be.prefs` junk-drawer key.** It loses because an unscoped bag cannot be migrated or
  schema-checked per feature, so the next three tracks cannot bound it.

## What it costs

Two writes per toggle (store plus host key) and a resolution path that has to stay honest about three
answers — true, false, and "nothing on record". The first is cheap; the second is the reason
`hcActive` caches the RESOLVED value in one place so the row, the body class and the print path cannot
disagree mid-boot.
