"""One-off: compare the failing-test titles of two mocha logs (scratch, not shipped)."""
import io
import re
import sys


def failing(path):
    rows = []
    suite = None
    test = None
    for line in io.open(path, encoding="utf-8", errors="replace"):
        m = re.match(r"^  \d+\) (.*)$", line.rstrip("\n"))
        if m:
            if suite:
                rows.append((suite, test))
            suite, test = m.group(1).strip(), ""
            continue
        m = re.match(r"^       (.*?):?$", line.rstrip("\n"))
        if m and suite and not test:
            test = m.group(1).strip()
    if suite:
        rows.append((suite, test))
    return rows


a = failing(sys.argv[1])  # baseline
b = failing(sys.argv[2])  # mine
sa = set(a)
sb = set(b)
print("baseline failures:", len(a), "unique:", len(sa))
print("mine     failures:", len(b), "unique:", len(sb))
new = sorted(sb - sa)
fixed = sorted(sa - sb)
print("\nNEW in mine (regressions):", len(new))
for s, t in new:
    print("  +", s, "::", t)
print("\nOnly in baseline (fixed or fixture-dependent):", len(fixed))
for s, t in fixed:
    print("  -", s, "::", t)
