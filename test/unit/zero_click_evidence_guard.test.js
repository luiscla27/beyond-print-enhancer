/**
 * Guard test for the DETAILED evidence write discipline in `scripts/measure_zero_click.js`
 * (track `zero_click_preview_improvement_20261103`, mission M1).
 *
 * WHY THIS FILE EXISTS. Measured 2026-11-14: `node scripts/measure_zero_click.js 151911403` — one
 * sheet id — wrote its 1-sheet record straight over `temp/ux_matrix/zero_click_evidence.json` and
 * destroyed the per-sheet rows of the other nine sheets. The gate file already refused that
 * (`if (results.summary.total === REPRESENTATIVE_SHEETS.length)`); the detailed file was written
 * UNCONDITIONALLY, so the loss landed on the only artifact that carries per-page measurements.
 *
 * So every arm below is falsified the same way: a subset run must never be pointed at the full-set
 * path, a full-set run must STILL be (otherwise the guard was written inverted and the complete
 * record stops being written at all), and the subset path must be a function of the sorted ids only
 * — same ids in any order, same file; different ids, a different file.
 *
 * `detailedEvidenceFor` is pure (no fs, no browser, no network), which is what makes the write
 * discipline testable without driving a live capture.
 */
"use strict";

const assert = require("assert");
const path = require("path");
const {
  detailedEvidenceFor,
  measurementErrors,
  REPRESENTATIVE_SHEETS,
} = require("../../scripts/measure_zero_click.js");

const FULL_NAME = "zero_click_evidence.json";
const N = REPRESENTATIVE_SHEETS.length;

/** The real sheet objects, sliced to the ids a run would have been given. */
function sheetsFor(ids) {
  return REPRESENTATIVE_SHEETS.filter((s) => ids.includes(s.id));
}

/** results as main() finalises them: summary.total is the number the guard reads. */
function results(total) {
  return {
    summary: { total, passed: total, failed: 0, pass_rate: 1 },
    sheets: Array.from({ length: total }, (_, i) => ({ id: String(200000000 + i), defects: [] })),
  };
}

/**
 * The SAME shape main() produces when a sheet throws: every sheet attempted, one row is a
 * `measurement_error` with `pages: 0`. The consultant found this hole on 2026-11-14 — `summary.total`
 * alone reads 10 here, so a total-only guard would let a holed record replace a good one.
 */
function holed(total) {
  const r = results(total);
  r.sheets[total - 1] = {
    id: "999999999",
    pages: 0,
    passes: false,
    defects: [{ class: "measurement_error", page: 0, detail: "TimeoutError: boom" }],
    defect_count: 1,
    per_page: [],
  };
  r.summary = { total, passed: total - 1, failed: 1, pass_rate: (total - 1) / total };
  return r;
}

const isFullSetPath = (p) => path.basename(p) === FULL_NAME;

describe("zero-click detailed evidence — a subset may not overwrite the full-set record", function () {
  it("routes a FULL-set run to zero_click_evidence.json", function () {
    const e = detailedEvidenceFor(results(N), REPRESENTATIVE_SHEETS);
    assert.strictEqual(e.fullSet, true);
    assert.ok(isFullSetPath(e.detailedPath), `expected ${FULL_NAME}, got ${e.detailedPath}`);
    assert.ok(e.message.includes(FULL_NAME), e.message);
    // A complete run is allowed to replace a complete record — no refusal text.
    assert.ok(!e.message.includes("NOT written"), e.message);
  });

  it("REFUSES the full-set path for a subset run, even a 9/10 one", function () {
    for (let k = 0; k < N - 1; k++) {
      const ids = REPRESENTATIVE_SHEETS.slice(0, k + 1).map((s) => s.id);
      const e = detailedEvidenceFor(results(ids.length), sheetsFor(ids));
      assert.strictEqual(e.fullSet, false, `${ids.length}/${N} sheets must not be a full set`);
      assert.ok(!isFullSetPath(e.detailedPath),
        `subset was routed to the full-set record: ${e.detailedPath}`);
      assert.ok(e.message.includes("NOT written"), e.message);
      assert.ok(e.message.includes(FULL_NAME), e.message);
      assert.ok(e.message.includes(`${ids.length}/${N} sheets`), e.message);
      assert.ok(e.message.includes(e.detailedPath), "the message must name where the record went");
      assert.ok(e.message.includes("must not overwrite"), e.message);
    }
  });

  it("keys the subset path on the sheet ids it actually measured", function () {
    const ids = ["151911403"];
    const e = detailedEvidenceFor(results(1), sheetsFor(ids));
    assert.strictEqual(path.basename(e.detailedPath), "zero_click_evidence_subset_151911403.json");
    // It still lives beside the full-set record, in the evidence dir.
    const evidenceDir = path.dirname(
      detailedEvidenceFor(results(N), REPRESENTATIVE_SHEETS).detailedPath,
    );
    assert.strictEqual(path.dirname(e.detailedPath), evidenceDir);
    assert.ok(e.detailedPath.includes(path.join("temp", "ux_matrix")), e.detailedPath);
  });

  it("is DETERMINISTIC: the same ids in argument order give the same path", function () {
    const a = ["146810516", "151911403", "86096113"];
    const b = [...a].reverse();
    assert.deepStrictEqual(sheetsFor(a).map((s) => s.id).sort(), sheetsFor(b).map((s) => s.id).sort());
    assert.strictEqual(
      detailedEvidenceFor(results(3), sheetsFor(a)).detailedPath,
      detailedEvidenceFor(results(3), sheetsFor(b)).detailedPath,
      "subset path must not depend on the order the ids were passed",
    );
  });

  it("gives DIFFERENT subsets different paths, so two runs cannot collide", function () {
    const p1 = detailedEvidenceFor(results(1), sheetsFor(["151911403"])).detailedPath;
    const p2 = detailedEvidenceFor(results(2), sheetsFor(["151911403", "168588918"])).detailedPath;
    assert.notStrictEqual(p1, p2, "a 1-sheet and a 2-sheet record share a path");
  });

  it("produces only Windows-legal filenames (the worktree is case-insensitive NTFS)", function () {
    const ids = REPRESENTATIVE_SHEETS.map((s) => s.id);
    for (let k = 0; k < N - 1; k++) {
      const name = path.basename(
        detailedEvidenceFor(results(k + 1), sheetsFor(ids.slice(0, k + 1))).detailedPath,
      );
      assert.match(name, /^zero_click_evidence_subset_\d{6,10}(-\d{6,10})*\.json$/, name);
      assert.ok(name.length <= 120, `filename is too long for Windows: ${name.length}`);
    }
  });

  it("reads summary.total, not the set size — a total that is short of N is a subset", function () {
    // The exact shape of the 2026-11-14 run: all sheets selected, one actually measured.
    const e = detailedEvidenceFor(results(N - 1), REPRESENTATIVE_SHEETS);
    assert.strictEqual(e.fullSet, false);
    assert.ok(!isFullSetPath(e.detailedPath), e.detailedPath);
  });

  it("REFUSES the full-set path when a sheet row is a measurement_error", function () {
    // The 2026-11-14 consultant finding: all ten ids attempted, one threw, so summary.total is 10
    // and a total-only guard would overwrite a good ten-row record with a holed one.
    const e = detailedEvidenceFor(holed(N), REPRESENTATIVE_SHEETS);
    assert.strictEqual(e.fullSet, false, "a run with a measurement_error row must not be a full set");
    assert.ok(!isFullSetPath(e.detailedPath), `holed run was routed to the full record: ${e.detailedPath}`);
    assert.ok(e.reason.includes("did not measure"), e.reason);
    assert.ok(e.reason.includes("999999999"), `the reason must name the failing sheet: ${e.reason}`);
    // Both files must agree, so the reason has to distinguish the two failure shapes.
    const subset = detailedEvidenceFor(results(3), sheetsFor(["151911403"]));
    assert.notStrictEqual(e.reason, subset.reason, "a holed run and a short run are different defects");
    assert.match(subset.reason, /partial run — 3\/10 sheets/);
  });

  it("still routes a CLEAN ten-row run to the full-set record", function () {
    const e = detailedEvidenceFor(results(N), REPRESENTATIVE_SHEETS);
    assert.strictEqual(e.fullSet, true);
    assert.strictEqual(e.reason, "");
    assert.ok(isFullSetPath(e.detailedPath), e.detailedPath);
  });

  it("names every errored sheet when more than one fails", function () {
    const r = holed(N);
    r.sheets[0] = { id: "888888888", defects: [{ class: "measurement_error" }] };
    const e = detailedEvidenceFor(r, REPRESENTATIVE_SHEETS);
    assert.strictEqual(e.fullSet, false);
    assert.ok(e.reason.includes("2 sheet(s) did not measure"), e.reason);
    assert.ok(e.reason.includes("888888888") && e.reason.includes("999999999"), e.reason);
  });

  it("measurementErrors() ignores every non-error defect class", function () {
    const r = results(N);
    r.sheets[0] = { id: "777777777", defects: [{ class: "clipped_content" }, { class: "blank_page" }] };
    assert.deepStrictEqual(measurementErrors(r), []);
    // A defect list that is absent is not an error either — older rows predate the field.
    assert.deepStrictEqual(measurementErrors({ summary: { total: 1 }, sheets: [{ id: "1" }] }), []);
    assert.deepStrictEqual(measurementErrors({ summary: { total: 0 } }), []);
  });

  it("mirrors the gate file's discipline: same condition, same refusal wording", function () {
    const full = detailedEvidenceFor(results(N), REPRESENTATIVE_SHEETS, N);
    const subset = detailedEvidenceFor(results(1), sheetsFor(["151911403"]), N);
    assert.strictEqual(full.fullSet, true);
    assert.strictEqual(subset.fullSet, false);
    assert.match(subset.message, /partial run — 1\/10 sheets/);
  });
});
