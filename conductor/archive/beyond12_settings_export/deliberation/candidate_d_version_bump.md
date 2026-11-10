# Candidate D — bump the settings-bundle schema to `2.0` and refuse `1.0`

## The proposal

`SETTINGS_BUNDLE_VERSION` goes `1.0` → `2.0` when the appearance record is added, and
`validateSettingsBundle` refuses any bundle that is not exactly the current version (which is what it
already does: `if (data.version !== SETTINGS_BUNDLE_VERSION) return {ok:false, error:"version_mismatch"}`
— js/persistence.js:789-791).

## Why it is attractive

- It is the *literal* reading of the comment the previous author left
  (js/persistence.js:687-688: "Bump when the shape of any section changes so an old bundle can be
  refused by name"). A schema changed, so the version changed; a reader that does not know the new
  field cannot silently mis-handle it.
- It keeps the validator a single equality test instead of a compatibility matrix.

## Why it loses — the fatality is concrete, not theoretical

In THIS validator a version mismatch is not "handle it carefully", it is **refuse the whole file**:

- A user who exported on 2026-11-06 (`version:"1.0"` in hand) upgrades the extension and imports the
  same file → `"<file> is not a valid settings file (version_mismatch)."` → their backup is dead. The
  backup is the one artifact whose whole purpose is to survive a reinstall.
- The field being added is **optional and additive**: `uiPreferences` is `{highContrast: boolean}` or
  absent. Nothing about a `1.0` bundle becomes ambiguous when the reader knows the field may exist —
  absent means "no appearance choice was recorded", which is exactly what an old exporter *did* record.
- The reverse direction is also safe: a `2.0`… i.e. a bundle with `uiPreferences` read by any
  pre-change reader is simply ignored (the old collector/validator never inspects unknown members), so
  no reader has to be taught anything.
- A bump at `2.0` would additionally force every OTHER fleet's bundle fixtures to be re-dated for a
  one-field addition — a merge-order cost paid by the fleet integration queue for no safety gained.

## The safe middle ground (what B does)

Keep `1.0`, treat the new member as OPTIONAL, and put the strictness where strictness is free: the
validator refuses a **present-but-wrong-typed** `uiPreferences` by name
(`ui_preferences_invalid`), so a hand-edited or tampered file still fails loudly while every bundle
in a user's hands keeps working. When a *breaking* change ever lands (a section whose meaning changes,
not a member that is added), THAT is when the bump is mandatory — and the comment's rule still holds
for that case.

## Verdict

**REJECTED.** Correct per the letter of the schema comment, wrong per the user-visible consequence: it
trades a working backup for a version number. The additive-optional reading is recorded as the rule for
this file until a breaking change appears.
