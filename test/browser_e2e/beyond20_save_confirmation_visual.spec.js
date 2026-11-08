/**
 * BEYOND-20 — the SAVE CONFIRMATION, photographed and measured (P-AC-6).
 *
 * The certified class is visual ("No visible success feedback follows a Save action in the
 * settings dialog"), so the unit suite cannot close it on its own: a passing jsdom case
 * proves a class landed on a node, not that the node READS as a confirmation on screen. This
 * spec drives the real extension, presses the real Save, and reads the confirmation from the
 * MAIN world — the one the pixels come from.
 *
 * What makes this a measurement and not a re-assertion of the code: it reads the COMPUTED
 * ink of `.be-ai-status` and compares it to the theme's own tokens as literals (goldHi
 * #E9D6A4 = rgb(233, 214, 164) / ember #D86A3D = rgb(216, 106, 61)). The pre-fix dialog
 * rendered that same node in the hint taupe, so the comparison fails against the pre-fix
 * code by construction — the delta is the fix.
 *
 * Either terminal state is accepted, because this environment may or may not grant the
 * `storage` permission to the staged extension; what is NOT accepted is a confirmation that
 * is indistinguishable from help text. The frame records whichever state was reached.
 *
 * Gating (graceful skip — a normal e2e run never captures):
 *   BEYOND20_SHOTS=1        enable capturing
 *   BEYOND20_SHOTS_DIR=...  override the artifact root
 *
 * Run:
 *   BEYOND20_SHOTS=1 npx mocha test/browser_e2e/beyond20_save_confirmation_visual.spec.js --timeout 900000
 */

"use strict";

const assert = require("assert");
const { launchExtensionContext, bootPage } = require("./_helpers.js");
const { contentCall } = require("./_helpers/inject.js");
const { captureHarness } = require("./_capture.js");

const cap = captureHarness({
  flag: "BEYOND20_SHOTS",
  dirVar: "BEYOND20_SHOTS_DIR",
  defaultDir: "vendor/docs/beyond20_success_confirmation",
});

/** Theme literals this spec holds the build to (js/ui_theme.js TOKENS). */
const GOLD_HI = "rgb(233, 214, 164)";
const EMBER = "rgb(216, 106, 61)";
const PROBE_KEY = "sk-probe-material-0123456789abcdef";

/** Read the confirmation the way the eye does: ink, weight, bar, state, announcement. */
const READ_CONFIRMATION = () => {
  const node = document.querySelector(".be-modal-overlay .be-ai-status");
  if (!node) return null;
  const cs = getComputedStyle(node);
  const hint = getComputedStyle(document.querySelector(".be-modal-overlay .be-modal-hint"));
  return {
    text: node.textContent,
    state: node.dataset.beSaveState || null,
    className: node.className,
    color: cs.color,
    fontWeight: cs.fontWeight,
    borderLeftWidth: cs.borderLeftWidth,
    borderLeftColor: cs.borderLeftColor,
    role: node.getAttribute("role"),
    ariaLive: node.getAttribute("aria-live"),
    // The control: the dialog's static promise text, which the confirmation must NOT match.
    hintColor: hint.color,
    hintFontWeight: hint.fontWeight,
  };
};

describe("BEYOND-20 P-AC-6 — the save confirmation is visible as a STATE in the real dialog", function () {
  this.timeout(900000);
  let ctx;

  before(async function () {
    ctx = await launchExtensionContext();
  });

  after(async function () {
    if (ctx) await ctx.close().catch(() => {});
  });

  it("after a real Save the confirmation carries success or error ink, never hint ink", async function () {
    const page = await bootPage(ctx);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(1500);

    const saved = await contentCall(ctx, "aiSettingsDialogProbe", [
      { typeKey: PROBE_KEY, leaveOpen: true, skipRevealCycles: true },
    ]);
    assert.strictEqual(saved.ok, true, "the dialog opened and Save was pressed: " + JSON.stringify(saved));
    await page.waitForTimeout(400);

    const seen = await page.evaluate(READ_CONFIRMATION);
    assert.ok(seen, "the confirmation node is in the shared DOM the camera photographs");

    assert.ok(
      seen.state === "success" || seen.state === "error",
      "a Save leaves a STATE behind, not an idle line: " + JSON.stringify(seen),
    );
    const expectedInk = seen.state === "success" ? GOLD_HI : EMBER;
    assert.strictEqual(
      seen.color,
      expectedInk,
      "the confirmation is painted in the state's own ink (" + seen.state + "): " + JSON.stringify(seen),
    );
    assert.notStrictEqual(
      seen.color,
      seen.hintColor,
      "…and it is NOT the hint taupe it was certified as: " + JSON.stringify(seen),
    );
    assert.strictEqual(seen.borderLeftWidth, "3px", "the state bar is drawn: " + seen.borderLeftWidth);
    assert.strictEqual(seen.borderLeftColor, expectedInk, "…in the same ink");
    assert.strictEqual(seen.fontWeight, "600", "…and the copy is weighted, not hint-weight: " + seen.fontWeight);
    assert.strictEqual(
      seen.role,
      seen.state === "success" ? "status" : "alert",
      "assistive tech is told what kind of event this is: " + seen.role,
    );
    assert.strictEqual(
      seen.ariaLive,
      seen.state === "success" ? "polite" : "assertive",
      "…and how urgently: " + seen.ariaLive,
    );
    assert.ok(seen.text.trim().length > 0, "the line is not empty: " + JSON.stringify(seen.text));

    // Record the terminal state in the run log: which one this environment reaches depends
    // on whether the staged extension was granted `storage`, and a reviewer should not have
    // to infer it from a screenshot name.
    process.stdout.write("      [beyond20] terminal state=" + seen.state + " text=" + JSON.stringify(seen.text) + "\n");

    if (cap.enabled) await cap.frame(page, "13-ai-settings-saved.png");
    await contentCall(ctx, "closeOverlays", []);
  });
});
