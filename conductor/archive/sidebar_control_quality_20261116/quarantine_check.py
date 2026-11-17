"""Enforce the quarantine: a file may carry a retracted rating figure ONLY if it is declared.

This is the machine enforcement the seats said did not exist. It reads the declared quarantined set
from QUARANTINE_MANIFEST.json and fails if ANY file inside the archived track folder carries a
retracted figure while not being declared. Exit 1 = violation.

Run:  python temp/mission/scq_20261116/quarantine_check.py
"""
import json
import pathlib
import re
import sys

TRACK = pathlib.Path(__file__).resolve().parent
MANIFEST = TRACK / "QUARANTINE_MANIFEST.json"

FIGURES = re.compile(r"\b(?:83\.33|86\.67|25/30|26/30|27/30)\b")
TEXT_EXT = {".md", ".json", ".jsonl", ".py", ".txt", ".yaml", ".yml"}

if not MANIFEST.exists():
    print(f"FAIL — no declared quarantined set at {MANIFEST}")
    sys.exit(1)

declared = json.loads(MANIFEST.read_text(encoding="utf-8"))
allowed = set(declared["declared_quarantined_set"]["files"])

violations = []
declared_with_hits = []
for p in sorted(TRACK.rglob("*")):
    if not p.is_file() or p.suffix.lower() not in TEXT_EXT:
        continue
    rel = p.relative_to(TRACK).as_posix()
    hits = FIGURES.findall(p.read_text(encoding="utf-8", errors="replace"))
    if hits and rel not in allowed:
        violations.append((rel, len(hits)))
    elif hits:
        declared_with_hits.append((rel, len(hits)))

print("DECLARED quarantined set (may carry figures):")
for f in sorted(allowed):
    n = dict(declared_with_hits).get(f, 0)
    print(f"  {'OK ' if n else 'n/a'} {f}  ({n} figure(s))")

undeclared = sorted(set(allowed) - {f for f, _ in declared_with_hits})
if undeclared:
    print("\nNOTE: declared files that no longer carry a figure (harmless, manifest can be tightened):")
    for f in undeclared:
        print("  -", f)

if violations:
    print("\nVIOLATIONS — figure(s) in files NOT in the declared quarantined set:")
    for rel, n in violations:
        print(f"  ! {rel}  ({n} figure(s))")
    print("\nQUARANTINE CHECK FAIL")
    sys.exit(1)

print(f"\nQUARANTINE CHECK OK — {len(declared_with_hits)} declared file(s) carry figures; "
      f"0 undeclared file(s) do.")
