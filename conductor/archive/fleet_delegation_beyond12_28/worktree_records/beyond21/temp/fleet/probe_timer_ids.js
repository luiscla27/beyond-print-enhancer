/* Scratch (temp/fleet): which timers does one print click arm, and which does afterprint clear?
 * Run: node temp/fleet/probe_timer_ids.js
 */
"use strict";

const { boot } = require("../../test/unit/encapsulation_debt/debt_harness.js");

const b = boot();
const { window, document } = b;
window.createControls();

const armed = new Map(); // id -> ms
const cleared = [];
const realSet = window.setTimeout.bind(window);
const realClear = window.clearTimeout.bind(window);
window.setTimeout = (fn, ms, ...rest) => {
  const id = realSet(fn, ms, ...rest);
  if (typeof ms === "number" && ms >= 60000) armed.set(id, ms);
  return id;
};
window.clearTimeout = (id) => {
  if (armed.has(id)) cleared.push(id);
  armed.delete(id);
  return realClear(id);
};

window.print = () => {};
const before = Array.from(armed.keys());
document.getElementById("be-btn-print").click();
const afterClick = Array.from(armed.entries()).filter(([id]) => !before.includes(id));
console.log("armed by the click:", JSON.stringify(afterClick));

window.dispatchEvent(new window.Event("afterprint"));
const stillArmed = Array.from(armed.entries());
console.log("cleared:", JSON.stringify(cleared));
console.log("still armed after afterprint:", JSON.stringify(stillArmed));

for (const [id] of stillArmed) realClear(id);
if (b.cleanup) b.cleanup();
