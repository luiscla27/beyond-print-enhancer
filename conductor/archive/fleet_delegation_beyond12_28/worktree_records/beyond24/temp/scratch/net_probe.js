// Scratch probe: can this box reach the live demo sheet the browser e2e boots?
"use strict";
const https = require("https");
const req = https.request(
  { host: "www.dndbeyond.com", path: "/characters/151911403", method: "HEAD", timeout: 15000 },
  (res) => {
    console.log("STATUS", res.statusCode);
    res.resume();
    res.on("end", () => process.exit(0));
  },
);
req.on("timeout", () => {
  console.log("TIMEOUT");
  req.destroy();
  process.exit(2);
});
req.on("error", (e) => {
  console.log("ERR", e.code || e.message);
  process.exit(1);
});
req.end();
