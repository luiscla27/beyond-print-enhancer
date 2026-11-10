"use strict";
// Scratch check: is the Playwright Chromium build present in this worktree?
const fs = require("fs");
const { chromium } = require("playwright");
const p = chromium.executablePath();
console.log("executablePath:", p);
console.log("exists:", fs.existsSync(p));
