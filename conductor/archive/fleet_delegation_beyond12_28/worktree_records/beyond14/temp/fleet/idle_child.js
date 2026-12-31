/**
 * idle_child.js — the long-lived child the ACL-4 interrupt test terminates.
 * Holds the event loop open for 10 minutes and does nothing else.
 */
"use strict";
setTimeout(() => process.exit(0), 10 * 60 * 1000);
