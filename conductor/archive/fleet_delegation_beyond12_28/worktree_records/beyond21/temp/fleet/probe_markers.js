/* Probe 5 (scratch): which tool-owned surfaces are ON SCREEN when the print is taken?
 * Grounds the spec's absence assertions in what is really up. Run: node temp/fleet/probe_markers.js */
"use strict";

const { launchExtensionContext, bootPage } = require("../../test/browser_e2e/_helpers.js");

(async () => {
  const ctx = await launchExtensionContext();
  const page = await bootPage(ctx);
  const facts = await page.evaluate(() => {
    const body = document.body.innerText || "";
    const vis = (el) => {
      if (!el) return false;
      const cs = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return cs.display !== "none" && cs.visibility !== "hidden" && r.width > 1 && r.height > 1;
    };
    const wrappers = Array.from(document.querySelectorAll(".be-section-wrapper"));
    const header = document.querySelector(".print-section-header");
    return {
      wrappers: wrappers.length,
      headerSelectorMatches: document.querySelectorAll(".print-section-header").length,
      firstWrapperFirstChildClass: wrappers[0] ? wrappers[0].firstElementChild.className : null,
      firstWrapperFirstLine: wrappers[0] ? (wrappers[0].innerText || "").split("\n")[0] : null,
      headerText: header ? (header.innerText || "").trim() : null,
      markers: {
        bootNotice: body.includes("No saved layout yet"),
        manageClones: body.includes("Manage Clones"),
        propertiesPlaceholder: body.includes("Select a section to edit its properties"),
        onboardingHint: !!document.querySelector("#be-onboarding-hint") && vis(document.querySelector("#be-onboarding-hint")),
        layerManagerVisible: vis(document.getElementById("print-enhance-layer-manager")),
        panelVisible: vis(document.getElementById("print-enhance-controls")),
        toastVisible: vis(document.querySelector(".be-feedback")),
        progressCount: document.querySelectorAll(".be-progress").length,
      },
      layerManagerText: (document.getElementById("print-enhance-layer-manager") || {}).innerText || null,
    };
  });
  console.log(JSON.stringify(facts, null, 2));
  await ctx.close();
})().catch((e) => {
  console.error("PROBE FAILED:", e && e.stack ? e.stack : e);
  process.exit(1);
});
