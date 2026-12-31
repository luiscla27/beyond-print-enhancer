/* Scratch (temp/fleet): is the clearTimeout override even reachable from the control's scope?
 * Run: node temp/fleet/probe_clear_reach.js
 */
"use strict";

const { boot } = require("../../test/unit/encapsulation_debt/debt_harness.js");

const b = boot();
const { window, document } = b;
window.createControls();

const realSet = window.setTimeout.bind(window);
const realClear = window.clearTimeout.bind(window);
const armed = new Map();
const cleared = [];
window.setTimeout = (fn, ms, ...rest) => {
  const id = realSet(fn, ms, ...rest);
  if (typeof ms === "number" && ms >= 60000) {
    armed.set(id, ms);
    console.log("armed", id, ms);
  }
  return id;
};
window.clearTimeout = (id) => {
  console.log("clearTimeout called with", id, "| tracked:", armed.has(id));
  cleared.push(id);
  armed.delete(id);
  return realClear(id);
};
console.log("override installed?", window.clearTimeout.toString().includes("clearTimeout called"));

window.print = () => {};
document.getElementById("be-btn-print").click();
console.log("armed after click:", JSON.stringify(Array.from(armed.entries())));

window.dispatchEvent(new window.Event("afterprint"));
const toasts = Array.from(document.querySelectorAll(".be-feedback-msg")).map((n) => n.textContent.trim());
console.log("toasts:", JSON.stringify(toasts));
console.log("cleared calls:", JSON.stringify(cleared));
console.log("still armed:", JSON.stringify(Array.from(armed.keys())));

for (const [id] of Array.from(armed.entries())) realClear(id);
if (b.cleanup) b.cleanup();
