// Scratch probe (not part of the repo): density constants + control census of one real row.
"use strict";
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const ROOT = path.resolve(__dirname, "..", "..");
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
window.DomManager = { getInstance: () => ({ getLayerManager: () => null }) };
new Function("window", "document", fs.readFileSync(path.join(ROOT, "js", "dom", "layer_manager.js"), "utf8"))(
  window,
  window.document,
);
const lm = new window.LayerManager();
const host = window.document.getElementById("host");
lm.renderLayerGroup({ id: "shapes-custom-1", label: "Custom layer" }, host);
const row = host.querySelector(".be-layer-row");
const strip = host.querySelector(".be-layer-mode-strip");
const list = host.querySelector(".be-layer-content-list");
const badge = host.querySelector(".be-layer-count");
const group = host.querySelector(".be-layer-group");
console.log("row buttons:", row.querySelectorAll("button").length);
console.log("strip segments:", strip.querySelectorAll("button").length);
console.log("badge:", !!badge);
console.log("group marginBottom:", group.style.marginBottom);
console.log("well padding:", list.style.padding, "minHeight:", list.style.minHeight, "marginTop:", list.style.marginTop);
const UiTheme = require(path.join(ROOT, "js", "ui_theme.js"));
console.log("strip css:", /\.be-layer-mode-strip \{[\s\S]*?\}/.exec(UiTheme.css)[0].replace(/\s+/g, " "));
const rowCss = /\.be-layer-row \{[\s\S]*?\}/.exec(UiTheme.css)[0].replace(/\s+/g, " ");
console.log("row css:", rowCss);
console.log("tiers:", JSON.stringify(UiTheme.tiers));
