#!/usr/bin/env python
"""glm channel: does one immediate RETRY survive the real 30k arm-C payload?
(C2 dropped glm once; my payload probe dropped it again at 340.7s, 2/2. Decide now whether
the panel recon can carry glm with a retry rule or must record it flaky.)"""
import io, json, os, re, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from repair_probe_channels import load_secrets
load_secrets()
# rebuild the exact arm-C payload via the payload probe module's construction
sys.argv = ["x"]
import importlib.util
spec = importlib.util.spec_from_file_location(
    "pp", os.path.join(os.path.dirname(os.path.abspath(__file__)), "repair_probe_payload.py"))
# simpler: re-derive payload inline (same code path as repair_probe_payload.py)
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
CORPUS = os.path.join(ROOT, "conductor", "tracks", "ai_arrange_repair_20261121", "ac1_repair_corpus.md")
ANCHORS = os.path.join(ROOT, "conductor", "tracks", "ai_arrange_repair_20261121", "ac1_repair_cell_anchors.md")
PACKET_REGEX = re.compile(r'###\s+(V-[A-Za-z0-9-]+)\s+\([^)]+\)\s*\n\*\*EVIDENCE\*\*:\s*(.*?)\s*\n\*\*EXPECTED\*\*', re.DOTALL)
packets = {p: e for p, e in PACKET_REGEX.findall(io.open(CORPUS, encoding="utf-8").read())}
anchors = io.open(ANCHORS, encoding="utf-8").read()
r_anchors = re.search(r'## REPAIR ANCHORS R1.*?(?=## REPAIR PACKET SPECIFICATIONS)', anchors, re.DOTALL).group(0)
prompt = ("You are a cold, blinded evaluator. You will score 64 constructed evidence packets.\n\n"
          "SCENARIO ACCEPTANCE CRITERIA (ID-keyed):\nSC-D1/SC-D2/SC-J2 definitions.\n\n"
          "CELL ANCHORS (R1-R7):\n" + r_anchors.strip() + "\n\nEVIDENCE PACKETS (64):\n" +
          "\n\n".join("%s:\n%s" % (p, packets[p]) for p in sorted(packets)) +
          "\n\nTASK: Score each packet. Output STRICT JSON: {\"vignettes\": {\"<id>\": <1-5 or \"refuse\">}}")
key = os.environ.get("SECONDARY_DEEPSEEK_API_KEY", "")
for attempt in range(1, 4):
    t0 = time.time()
    try:
        req = urllib.request.Request("https://api.b.ai/v1/chat/completions",
            data=json.dumps({"model": "glm-5.3", "messages": [{"role": "user", "content": prompt}],
                             "temperature": 0, "max_tokens": 32000}).encode(), method="POST",
            headers={"Content-Type": "application/json", "Authorization": "Bearer " + key,
                     "User-Agent": "Mozilla/5.0 (cold-calibration)"})
        with urllib.request.urlopen(req, timeout=420) as r:
            resp = json.loads(r.read().decode("utf-8", "replace"))
        ch = resp["choices"][0]
        content = (ch.get("message", {}) or {}).get("content") or ""
        fm = re.search(r'\{.*\}', content, re.DOTALL)
        got = (json.loads(fm.group(0)).get("vignettes") or {}) if fm else {}
        print("attempt %d: OK finish=%s content=%d parsed=%d/64 reasoning=%s %.1fs" % (
            attempt, ch.get("finish_reason"), len(content), len(got),
            (resp.get("usage", {}).get("completion_tokens_details") or {}).get("reasoning_tokens"),
            time.time()-t0))
        if len(got) >= 50:
            break
    except Exception as e:
        print("attempt %d: FAIL %s %.1fs" % (attempt, str(e)[:120], time.time()-t0))
    time.sleep(3)
