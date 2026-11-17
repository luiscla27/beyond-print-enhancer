You are the expert consultant seat in this project's conductor protocol. This is a READ-ONLY consultation: do not write files, do not run mutations. Answer the question posed below with concrete, falsifiable recommendations.

PROJECT: dndbeyond-printenhance — a userscript (js/, css/, index.html) that improves D&D Beyond character sheets for PRINT. Sidebar = the print options panel built in js/controls.js (grouped trays LAYOUT/OUTPUT/…; each group header has a fold toggle; advanced controls hide behind a per-tray "More" button).

CONTEXT (measured, do not re-derive):
- The UX scoring matrix (vendor/.reasonix/skills/ux-scoring-matrix/matrix.json) scores criterion `sidebar_control_quality` (weight 8%) from SIX mapped scenario/metric cells:
  * SC-B1 "Toggle Section Visibility" click_interaction_count = 4
  * SC-B1 visual_feedback = 5
  * SC-B2 "Adjust Font Size" click_interaction_count = 3   (worst cell; SC-B2 accessibility also = 2)
  * SC-B3 "Change Paper Size / Margins" time_efficiency = 5
  * SC-H1 "Print Preview Matches Output" click_interaction_count = 4
  * SC-I2 "Large Character Sheet (100+ sections)" click_interaction_count = 4
  Current criterion = 83.33 (25/30). Target >= 90. Arithmetic: lifting all four click cells 4->5 gives 29/30 = 96.67; SC-B2.click 3->4 alone gives 86.67; so the criterion NEEDS at minimum SC-B2.click to rise AND at least two more click cells to rise (or equivalent movement in SC-B3.time).
- What was already delivered (commit f55d110, tests green): (1) per-tray "More" progressive disclosure hiding advanced controls (Add Shape, Manage Compact, AI Arrange, AI Settings in LAYOUT; Export/Import Settings, Undo History, Restore backup in OUTPUT) — primary actions stay visible; (2) logical grouping of controls within trays with foldable group headers (aria-expanded, focus management on collapse). Measured effect: sidebar_information_architecture 80 -> 84 (one cell, SC-B1.cognitive_load 3->4). It did NOT move sidebar_control_quality at all (still 83.33) because progressive disclosure ADDS a click for every row it hides, and grouping is visual.
- Failed/voided approaches (do NOT re-propose as the fix): claiming the criterion moved by editing evidence without a measured probe (voided as fabrication); Cluster B "grouping" alone (rejected in OSD deliberation: purely visual, no click reduction); Cluster A progressive disclosure (delivered — helps IA, neutral-to-negative on clicks).
- The matrix's own gap analysis names the residual defects: "slider precision, color picker affordance, filter reset clarity" (plus density/scanability, now partly addressed).
- Cluster C (discoverability onboarding) and Cluster D (responsive behavior) were never attempted; both were judged mechanism-weak for CLICK reduction.

THE QUESTION (what am I doing wrong / what actually works):
Which concrete mechanisms — grounded in this specific UI — will REDUCE THE NUMBER OF CLICKS (or the effective interaction time) for these five sidebar flows: (1) toggling section visibility, (2) adjusting font size, (3) changing paper size/margins, (4) preview-matching adjustments, (5) operating on a 100+ section sheet? Consider e.g. direct manipulation on the canvas/preview instead of sidebar controls, keyboard shortcuts, sliders with live preview, remembering per-section state, bulk operations, drag interactions, double-click/double-toggle behaviors, context-aware defaults. For each mechanism: name the exact control/scenario it targets, the expected cell movement (which of the six cells rises and why), the implementation surface in js/controls.js (or elsewhere), regression risk, and how to MEASURE the movement honestly (what probe/evidence would show the click count actually dropped — the project voids unmeasured claims).

Rank the mechanisms by (expected criterion movement per implementation effort). End with: the minimal set of mechanisms whose combined measured effect plausibly reaches >= 90, and the single biggest risk that the same fabrication-vs-measurement trap recurs.

Format: concise markdown, falsifiable claims only, no preamble.
