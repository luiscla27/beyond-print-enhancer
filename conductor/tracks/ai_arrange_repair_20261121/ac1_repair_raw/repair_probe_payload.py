#!/usr/bin/env python
"""Phase 2.2 pre-check — build the REPAIR arm-C prompt EXACTLY as the repair harness will
(64 packets + R1-R7 + vocabulary acceptance text), assert the parse gate 64/64, and dry-run
each cold-panel channel against the REAL payload (no scored values, no filed numbers).
Purpose: catch truncation / reasoning-starvation / JSON-shape failures BEFORE the blind run.
"""
import io, json, os, re, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from repair_probe_channels import load_secrets
load_secrets()

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
CORPUS = os.path.join(ROOT, "conductor", "tracks", "ai_arrange_repair_20261121", "ac1_repair_corpus.md")
ANCHORS = os.path.join(ROOT, "conductor", "tracks", "ai_arrange_repair_20261121", "ac1_repair_cell_anchors.md")

PACKET_REGEX = re.compile(
    r'###\s+(V-[A-Za-z0-9-]+)\s+\([^)]+\)\s*\n\*\*EVIDENCE\*\*:\s*(.*?)\s*\n\*\*EXPECTED\*\*',
    re.DOTALL)
text = io.open(CORPUS, encoding="utf-8").read()
packets = {pid: ev for pid, ev in PACKET_REGEX.findall(text)}
print("parse gate: %d/64 packets parsed" % len(packets))
assert len(packets) == 64, "INJECTOR UNDER-PARSE: %d != 64" % len(packets)

anchors_text = io.open(ANCHORS, encoding="utf-8").read()
# Keep only the R1-R7 sections (everything from '## REPAIR ANCHORS R1' to '## REPAIR PACKET SPECIFICATIONS')
m = re.search(r'## REPAIR ANCHORS R1.*?(?=## REPAIR PACKET SPECIFICATIONS)', anchors_text, re.DOTALL)
r_anchors = m.group(0) if m else anchors_text
print("R1-R7 anchor block chars:", len(r_anchors))

prompt = "You are a cold, blinded evaluator. You will score 64 constructed evidence packets.\n\n"
prompt += "SCENARIO ACCEPTANCE CRITERIA (ID-keyed):\n"
prompt += ("SC-D1 — AI Arrange — One-Click Layout Optimization: open control panel; click AI Arrange; "
           "wait; review before/after diff; Accept; print preview.\n"
           "SC-D2 — AI Border Generation + Refinement: click AI Border; review 3+ variants; Refine one; "
           "adjust parameters; regenerate; accept.\n"
           "SC-J2 — Handle Network Failure During AI Generation: start AI Border generation; simulate "
           "network failure; graceful error + retry; retry after restore completes.\n\n")
prompt += "CELL ANCHORS (R1-R7 — use THESE to assign each packet a rating 1-5 or refuse):\n"
prompt += r_anchors.strip() + "\n\n"
prompt += "EVIDENCE PACKETS (64, each with an ID and EVIDENCE text):\n"
lines = []
for pid in sorted(packets):
    lines.append("%s:\n%s" % (pid, packets[pid]))
prompt += "\n\n".join(lines)
prompt += ("\n\nTASK: Score each packet. Output STRICT JSON:\n"
           '{"vignettes": {"<packet-id>": <1-5 or "refuse">, ...}}\n'
           'Rules: NEVER output anything outside the JSON. If evidence is insufficient per the anchor, '
           'output "refuse" (lowercase). Do not guess. Do not explain.')
print("full arm-C payload chars:", len(prompt))

# 64 packet ids the answer must carry
ids = sorted(packets)
PANEL = [
    ("claude", "https://api.b.ai/v1/chat/completions", "claude-sonnet-5.5", "SECONDARY_DEEPSEEK_API_KEY"),
    ("glm", "https://api.b.ai/v1/chat/completions", "glm-5.3", "SECONDARY_DEEPSEEK_API_KEY"),
    ("deepseek-v4.1", "https://api.b.ai/v1/chat/completions", "deepseek-v4.1-flash", "SECONDARY_DEEPSEEK_API_KEY"),
    ("qwen", "https://openrouter.ai/api/v1/chat/completions", "qwen/qwen-2.5-72b-instruct", "OPEN_ROUTER_API_KEY"),
    ("gemini-2.5", "https://openrouter.ai/api/v1/chat/completions", "google/gemini-2.5-pro", "OPEN_ROUTER_API_KEY"),
]
out = {}
for label, ep, model, key_name in PANEL:
    key = os.environ.get(key_name, "")
    payload = {"model": model, "messages": [{"role": "user", "content": prompt}],
               "temperature": 0, "max_tokens": 24000}
    t0 = time.time()
    try:
        req = urllib.request.Request(ep, data=json.dumps(payload).encode(), method="POST",
            headers={"Content-Type": "application/json", "Authorization": "Bearer " + key,
                     "HTTP-Referer": "https://reasonix.local", "User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=600) as r:
            resp = json.loads(r.read().decode("utf-8", "replace"))
        ch = resp["choices"][0]
        content = ch.get("message", {}).get("content") or ""
        u = resp.get("usage", {}) or {}
        # try to parse the model JSON
        got = {}
        try:
            fm = re.search(r'\{.*\}', content, re.DOTALL)
            blob = json.loads(fm.group(0)) if fm else {}
            got = blob.get("vignettes") or {}
        except Exception:
            pass
        missing = [i for i in ids if i not in got]
        out[label] = {"finish": ch.get("finish_reason"), "content_len": len(content),
                      "parsed_answers": len(got), "missing": len(missing),
                      "missing_sample": missing[:6],
                      "completion_tokens": u.get("completion_tokens"),
                      "reasoning_tokens": (u.get("completion_tokens_details") or {}).get("reasoning_tokens"),
                      "seconds": round(time.time()-t0, 1)}
    except Exception as e:
        out[label] = {"status": "FAIL", "err": str(e)[:200], "seconds": round(time.time()-t0, 1)}
    print("== %-14s %s" % (label, json.dumps(out[label])[:300]))
    time.sleep(1)
io.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "repair_probe_payload.json"),
        "w", encoding="utf-8").write(json.dumps(out, indent=1))
