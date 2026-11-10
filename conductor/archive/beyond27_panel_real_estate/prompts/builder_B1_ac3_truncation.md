# Builder B1 — BEYOND-27/AC-3 (title truncation)

You are an EXTERNAL Builder agent. You work in exactly one git worktree:

```
C:\luiscla27\projects\dndbeyond-printenhance-beyond27
```

Rules that override everything else:

- **NEVER run `git push`** (local commits only, and in fact you must NOT commit at all — the Manager commits).
- Do not create Markdown files anywhere. Do not write to `temp/issues/`.
- Touch only the files listed under "Deliverable". Nothing else.
- No new npm dependencies. No build step.
- Verify with the exact commands in "Verification" and paste their real output in your final answer.

## The criterion (verbatim from the track)

> **BEYOND-27/AC-3 (title truncation).** Every clipped row label exposes its full text: for every
> row whose label reports `scrollWidth > clientWidth`, `title === label` and the accessible name
> contains the label; 0 clipped rows without a title.

## Measured facts (already verified by the Manager — do not re-litigate)

- Layer rows are built in `js/dom/layer_manager.js`, method `renderLayerGroup(layer, parent)`
  (starts around line 540). The label element is created like this:

  ```js
  const label = document.createElement('span');
  label.textContent = layer.label;
  label.style.cursor = 'pointer';
  label.style.flex = '1';
  ```

  It carries **no `title` and no `aria-label`**, so a clipped label's full text is unreachable.
- The clip is CSS: `js/ui_theme.js:1092` — `.be-layer-row > span:first-child { flex: 1 1 auto;
  min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }`.
- The row is renamed through `this.showRenameModal(layer)` (double-click on the label). Whatever
  updates the label text on rename must keep `title`/`aria-label` in sync — find that path
  (`showRenameModal` / the rename commit handler in the same file) and keep it in sync there too.
- The count badge next to the label already sets `countSpan.title = 'Items in this layer';` — that
  is a different element; do not remove it.

## Deliverable

1. `js/dom/layer_manager.js`
   - Give the row label a stable class (`be-layer-label`), and always set
     `label.title = layer.label;` and `label.setAttribute('aria-label', layer.label);` at creation
     time (unconditionally — a title on an unclipped row is harmless, and the criterion is
     "0 clipped rows without a title").
   - Keep the title/aria-label correct after a rename (same string as the rendered text).
2. `test/unit/panel_real_estate_truncation.test.js` (new file)
   - Follow the house style of `test/unit/ia_consistency.test.js` (source assertions are the norm;
     jsdom is available via `jsdom` devDependency if you need a DOM).
   - Assert, at minimum:
     a. the built label always carries `title` equal to its text and an `aria-label` containing it;
     b. no row-label creation path in `js/dom/layer_manager.js` exists that sets `label.textContent`
        without setting the title (guard against a future second writer);
     c. the rename path re-syncs both attributes.
   - Every assertion needs a message that states the failure in the product's words.

## Verification (run these, paste output)

```
npx eslint js/dom/layer_manager.js test/unit/panel_real_estate_truncation.test.js
npx mocha test/unit/panel_real_estate_truncation.test.js
```

Both must exit 0. Report: files changed, the two commands with their real pass counts, and any
place where the tree contradicted this brief (do not silently work around it — say so).
