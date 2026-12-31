#!/usr/bin/env python
"""Phase 2.1 — fifth-seat trial on the REAL arm-C payload (64 packets + R1-R7).
Candidates: openai/gpt-5-mini (OpenAI family, instance-fresh vs the 11-18 gpt-4o-mini leg)
and mistralai/mistral-large (Mistral family, instance-fresh vs Commit C mistral-medium-3-5).
Gate: finish=stop, >=60/64 parsed answers, no content truncation."""
import io, json, os, re, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from repair_probe_channels import load_secrets
load_secrets()
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
CORPUS = os.path.join(ROOT, "conductor", "tracks", "ai_arrange_repair_20261121", "ac1_repair_corpus.md")
ANCHORS = os.path.join(ROOT, "conductor", "tracks", "ai_arrange_repair_20261121", "ac1_repair_cell_anchors.md")
PR = re.compile(r'###\s+(V-[A-Za-z0-9-]+)\s+\([^)]+\)\s*\n\*\*EVIDENCE\*\*:\s*(.*?)\s*\n\*\*EXPECTED\*\*', re.DOTALL)
packets = {p: e for p, e in PR.findall(io.open(CORPUS, encoding="utf-8").read())}
r_anchors = re.search(r'## REPAIR ANCHORS R1.*?(?=## REPAIR PACKET SPECIFICATIONS)',
                      io.open(ANCHORS, encoding="utf-8").read(), re.DOTALL).group(0)
ARM_C = ("You are a cold, blinded evaluator. You will score 64 constructed evidence packets.\n\n"
         "CELL ANCHORS (R1-R7 — use THESE to assign each packet a rating 1-5 or refuse):\n"
         + r_anchors.strip() + "\n\nEVIDENCE PACKETS (64 packets, each with an ID and EVIDENCE text):\n"
         + "\n\n".join("%s:\n%s" % (p, packets[p]) for p in sorted(packets))
         + "\n\nTASK: Score each packet. Output STRICT JSON: {\"vignettes\": {\"<packet-id>\": <1-5 or \"refuse\">, ...}}\n"
           "Rules: NEVER output anything outside the JSON. Insufficient evidence per the anchor -> \"refuse\" (lowercase). Do not guess. Do not explain.")
ids = sorted(packets)
for label, model in (("gpt-5-mini", "openai/gpt-5-mini"), ("mistral-large", "mistralai/mistral-large")):
    key = os.environ.get("OPEN_ROUTER_API_KEY", "")
    t0 = time.time()
    try:
        req = urllib.request.Request("https://openrouter.ai/api/v1/chat/completions",
            data=json.dumps({"model": model, "messages": [{"role": "user", "content": ARM_C}],
                             "temperature": 0, "max_tokens": 32000}).encode(), method="POST",
            headers={"Content-Type": "application/json", "Authorization": "Bearer " + key,
                     "HTTP-Referer": "https://reasonix.local"})
        with urllib.request.urlopen(req, timeout=600) as r:
            resp = json.loads(r.read().decode("utf-8", "replace"))
        ch = resp["choices"][0]
        content = (ch.get("message") or {}).get("content") or ""
        m = re.search(r'\{.*\}', content, re.DOTALL)
        got = (json.loads(m.group(0)).get("vignettes") or {}) if m else {}
        missing = [i for i in ids if i not in got]
        print("%-14s finish=%-6s parsed=%d/64 missing=%d reasoning=%s %.1fs" % (
            label, ch.get("finish_reason"), len(got), len(missing),
            (resp.get("usage", {}).get("completion_tokens_details") or {}).get("reasoning_tokens"),
            time.time() - t0))
    except Exception as e:
        print("%-14s FAIL %s %.1fs" % (label, str(e)[:140], time.time() - t0))
