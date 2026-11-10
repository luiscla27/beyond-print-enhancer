/* scratch: measure the char budget the state_feedback_contract slice gives the Print action */
"use strict";
const fs = require("fs");
const path = require("path");
const SRC = fs.readFileSync(path.resolve(__dirname, "../../js/controls.js"), "utf8");
const start = SRC.indexOf('id: "be-btn-print"');
const printAt = SRC.indexOf("window.print();", start);
const afterAt = SRC.indexOf('"afterprint"', start);
console.log(
  JSON.stringify(
    {
      start,
      printOffset: printAt - start,
      afterprintOffset: afterAt - start,
      sliceBudget: 2400,
      printHeadroom: 2400 - (printAt - start),
      afterprintHeadroom: 2400 - (afterAt - start),
    },
    null,
    2,
  ),
);
