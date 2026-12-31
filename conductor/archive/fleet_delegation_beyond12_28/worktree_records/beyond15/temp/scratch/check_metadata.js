#!/usr/bin/env node
'use strict';
// scratch check: does the edited metadata.json parse, and does it still carry all 7 criteria?
const fs = require('fs');
const p = 'conductor/tracks/beyond15_layer_reorder/metadata.json';
const meta = JSON.parse(fs.readFileSync(p, 'utf8'));
const ids = Object.keys(meta.acceptance_criteria.criteria);
const st = Object.keys(meta.acceptance_status || {});
console.log(`parsed OK: criteria=${ids.length} [${ids.join(',')}] acceptance_status=${st.length} keys_match=${ids.every((i) => st.includes(i))}`);
console.log(`status=${meta.status}`);
console.log(`delivery.commits=${JSON.stringify(meta.delivery.commits)} pushed=${meta.delivery.pushed}`);
