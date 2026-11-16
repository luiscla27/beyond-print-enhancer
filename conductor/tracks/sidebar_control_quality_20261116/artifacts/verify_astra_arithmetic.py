# -*- coding: utf-8 -*-
"""Print the matrix scoring formula + severity penalties, and recompute the criterion
movements Astra's brief relies on (83.33 baseline; B2.click 3->4; one click 4->5; all to 5)."""
import json

m = json.load(open('vendor/.reasonix/skills/ux-scoring-matrix/matrix.json'))
print('scoring_formula:', json.dumps(m.get('scoring_formula'), indent=1))
print()
print('severity_penalties:', json.dumps(m.get('severity_penalties'), indent=1)[:800])
print()
# criterion rating from the six mapped cells
cells = [4, 5, 3, 5, 4, 4]
print('baseline six cells:', cells, 'mean:', sum(cells) / len(cells))
# Astra's claims
print('B2.click 3->4 + one 4->5 :', (4 + 5 + 4 + 5 + 5 + 4) / 6)
print('B2.click 3->5 alone      :', (4 + 5 + 5 + 5 + 4 + 4) / 6)
print('all four click cells -> 5:', (5 + 5 + 5 + 5 + 5 + 5) / 6)
