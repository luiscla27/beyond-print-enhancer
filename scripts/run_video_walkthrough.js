#!/usr/bin/env node
/**
 * One-shot runner for the Playwright video walkthrough
 *
 * Usage:
 *   node scripts/run_video_walkthrough.js                      # full walkthrough
 *   node scripts/run_video_walkthrough.js --headless           # CI mode (no video)
 *   node scripts/run_video_walkthrough.js --section "AI Arrange"
 *   node scripts/run_video_walkthrough.js --debug              # Playwright inspector
 *
 * Prerequisites: `npx playwright install chromium` (one time).
 * The extension loads unpacked from the project root, so no build step is needed.
 */
"use strict";

const { execFileSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const ROOT = path.resolve(__dirname, "..");
const TEST_FILE = path.join(ROOT, "test", "video_walkthrough.spec.js");
const PLAYWRIGHT_CONFIG = path.join(ROOT, "playwright.config.mjs");
const VIDEO_DIR = path.join(ROOT, "test-results", "video-walkthrough");

function log(msg) {
  console.log(`[video-walkthrough] ${msg}`);
}
function fail(msg) {
  console.error(`[video-walkthrough][error] ${msg}`);
  process.exitCode = 1;
}

function parseArgs(argv) {
  const args = { section: null, headless: false, debug: false, help: false };
  for (const arg of argv) {
    if (arg === "--headless") args.headless = true;
    else if (arg === "--debug") args.debug = true;
    else if (arg === "-h" || arg === "--help") args.help = true;
    else if (arg.startsWith("--section=")) args.section = arg.slice("--section=".length);
    else if (!arg.startsWith("-")) args.section = arg;
  }
  return args;
}

function printHelp() {
  console.log(`
Playwright Video Walkthrough Runner
===================================

Usage:
  node scripts/run_video_walkthrough.js [options] [section-name]

Options:
  --headless       Run headless (no video, faster, CI-friendly)
  --debug          Open the Playwright inspector
  --section=NAME   Run only tests matching NAME (grep pattern)
  -h, --help       Show this help

Examples:
  node scripts/run_video_walkthrough.js                      # full walkthrough
  node scripts/run_video_walkthrough.js "AI Arrange"         # one section
  node scripts/run_video_walkthrough.js --headless           # CI mode

Output (test-results/video-walkthrough/):
  *.webm    recorded video (headed runs only)
  trace.zip open with: npx playwright show-trace <file>
  *.png     per-section screenshots
`);
}

function preflight() {
  if (!fs.existsSync(TEST_FILE)) {
    fail(`test file not found: ${TEST_FILE}`);
    return false;
  }
  if (!fs.existsSync(PLAYWRIGHT_CONFIG)) {
    fail(`playwright config not found: ${PLAYWRIGHT_CONFIG}`);
    return false;
  }
  if (!fs.existsSync(path.join(ROOT, "manifest.json"))) {
    fail("manifest.json missing at the project root — extension cannot be loaded unpacked");
    return false;
  }
  return true;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }
  if (!preflight()) return;

  fs.mkdirSync(VIDEO_DIR, { recursive: true });

  // Playwright treats the positional arg as a REGEX, so a Windows backslash path would be read as
  // an escape. Forward slashes work on every platform.
  const testRel = path.relative(ROOT, TEST_FILE).split(path.sep).join("/");
  const cliArgs = ["playwright", "test", testRel, "--project=chromium"];
  if (!args.headless) cliArgs.push("--headed");
  if (args.debug) cliArgs.push("--debug");
  if (args.section) cliArgs.push("-g", args.section);

  log(`running: npx ${cliArgs.join(" ")}`);
  execFileSync(process.execPath, [require.resolve("@playwright/test/cli"), ...cliArgs.slice(1)], {
    cwd: ROOT,
    stdio: "inherit",
    env: { ...process.env, PENH_WALKTHROUGH_HEADLESS: args.headless ? "1" : "0" },
  });

  log("walkthrough complete");
  log(`results: ${VIDEO_DIR}`);
}

main();
