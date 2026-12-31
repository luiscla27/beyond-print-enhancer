// Scratch probe (not part of the repo): can jsdom build one real layer row?
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.resolve(__dirname, "..", "..");
const src = fs.readFileSync(path.join(ROOT, "js", "dom", "layer_manager.js"), "utf8");

const dom = new JSDOM("<!DOCTYPE html><html><body><div id='host'></div></body></html>", {
  url: "https://www.dndbeyond.com/characters/151911403",
  pretendToBeVisual: true,
});
const { window } = dom;
global.window = window;
global.document = window.document;
global.HTMLElement = window.HTMLElement;
global.Node = window.Node;
global.NodeList = window.NodeList;
window.safeLog = () => {};

try {
  new Function("window", "document", src)(window, window.document);
} catch (e) {
  console.log("EVAL ERROR:", e.message);
}
console.log("LayerManager?", typeof window.LayerManager);
try {
  window.DomManager = { getInstance: () => ({ getLayerManager: () => null }) };
  const lm = new window.LayerManager();
  console.log("instance ok");
  const layer = { id: "sections", label: "An extremely long layer name that will be clipped for sure" };
  const parent = window.document.getElementById("host");
  lm.renderLayerGroup(layer, parent);
  const label = parent.querySelector(".be-layer-label");
  console.log("label?", !!label, "title=", label && label.title, "aria=", label && label.getAttribute("aria-label"));
  const group = parent.querySelector(".be-layer-group");
  console.log("group marginBottom:", group && group.style.marginBottom);
} catch (e) {
  console.log("RENDER ERROR:", e.message);
}
