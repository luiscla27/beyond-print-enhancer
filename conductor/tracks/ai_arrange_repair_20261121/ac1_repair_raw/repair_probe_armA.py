#!/usr/bin/env python
"""Phase 2.1 — arm-A dry run with the REPAIR anchors R1-R7 on Fixture A.
C2's arm A used AA-1..AA-7 (executed-receipt bar) → 2/2 OK legs refused 5-6/7 cells.
The repair design (ac1_repair_cell_anchors.md principle 1) makes the CODE-READ tier scorable
as 4, not a refusal. This probe MEASURES whether R1-R7 actually change that behavior on the
real Fixture A payload, per channel, with no blind-run commitment (raws go to a probe file)."""
import io, json, os, re, sys, time, urllib.request, urllib.error
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from repair_probe_channels import load_secrets
load_secrets()
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "temp", "scratch"))
ANCHORS = os.path.join(ROOT, "conductor", "tracks", "ai_arrange_repair_20261121", "ac1_repair_cell_anchors.md")
r_anchors = re.search(r'## REPAIR ANCHORS R1.*?(?=## REPAIR PACKET SPECIFICATIONS)',
                      io.open(ANCHORS, encoding="utf-8").read(), re.DOTALL).group(0)
FIXTURE_A = io.open(os.path.join(ROOT, "temp", "scratch", "ac1_commitC2_calibrate.py"), encoding="utf-8").read()
m = re.search(r'FIXTURE_A = """(.*?)"""', FIXTURE_A, re.DOTALL)
fixture_a = m.group(1)
MAPPED = ["SC-D1.error_resistance","SC-D1.visual_feedback","SC-D1.reliability","SC-D2.reliability","SC-D2.visual_feedback","SC-J2.error_resistance","SC-J2.visual_feedback"]
prompt = ("You are a cold, blinded evaluator. You will score 7 mapped cells of the UX scoring matrix.\n\n"
          "PRODUCT-STATE FACTS (Fixture A — grid-era product state):\n" + fixture_a.strip() + "\n\n"
          "ASSIGNMENT ANCHORS (R1-R7 — assign each cell 1-5 or refuse):\n" + r_anchors.strip() + "\n\n"
          'TASK: Score each of the 7 cells. Output STRICT JSON: {"cells": {'
          + ", ".join('"%s": <1-5 or "refuse">' % c for c in MAPPED) + "}}\n"
          'Rules: NEVER output anything outside the JSON. Insufficient evidence per the anchor -> "refuse".')
print("arm-A payload chars:", len(prompt))
PANEL = [("claude","claude-sonnet-5.5","SECONDARY_DEEPSEEK_API_KEY","https://api.b.ai/v1/chat/completions"),
         ("deepseek-v4.1","deepseek-v4.1-flash","SECONDARY_DEEPSEEK_API_KEY","https://api.b.ai/v1/chat/completions"),
         ("qwen","qwen/qwen-2.5-72b-instruct","OPEN_ROUTER_API_KEY","https://openrouter.ai/api/v1/chat/completions"),
         ("gemini-2.5","google/gemini-2.5-pro","OPEN_ROUTER_API_KEY","https://openrouter.ai/api/v1/chat/completions"),
         ("mistral-large","mistralai/mistral-large","OPEN_ROUTER_API_KEY","https://openrouter.ai/api/v1/chat/completions")]
FILED = dict(zip(MAPPED,[5,5,4,4,4,5,5]))
res = {}
for label, model, key_name, ep in PANEL:
    key = os.environ.get(key_name,"")
    t0=time.time()
    try:
        req=urllib.request.Request(ep, data=json.dumps({"model":model,"messages":[{"role":"user","content":prompt}],
            "temperature":0,"max_tokens":24000}).encode(), method="POST",
            headers={"Content-Type":"application/json","Authorization":"Bearer "+key,
                     "HTTP-Referer":"https://reasonix.local","User-Agent":"Mozilla/5.0 (cold-calibration)"})
        with urllib.request.urlopen(req, timeout=600) as r:
            resp=json.loads(r.read().decode("utf-8","replace"))
        ch=resp["choices"][0]; content=(ch.get("message") or {}).get("content") or ""
        m2=re.search(r'\{.*\}', content, re.DOTALL)
        cells=(json.loads(m2.group(0)).get("cells") or {}) if m2 else {}
        vals={c:cells.get(c) for c in MAPPED}
        refusals=sum(1 for v in vals.values() if isinstance(v,str) and v.lower()=="refuse")
        complete=all(isinstance(v,(int,float)) for v in vals.values())
        composite=round(sum(v for v in vals.values() if isinstance(v,(int,float)))/35*100,2) if complete else None
        match=sum(1 for c in MAPPED if vals[c]==FILED[c])
        res[label]={"finish":ch.get("finish_reason"),"refusals":refusals,"complete":complete,
                    "composite":composite,"cells_match_filed":match,"cells":vals,
                    "reasoning":(resp.get("usage",{}).get("completion_tokens_details") or {}).get("reasoning_tokens"),
                    "secs":round(time.time()-t0,1)}
    except Exception as e:
        res[label]={"status":"FAIL","err":str(e)[:160],"secs":round(time.time()-t0,1)}
    print("== %-14s %s" % (label, json.dumps(res[label])[:340]))
    time.sleep(1)
io.open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"repair_probe_armA.json"),
        "w",encoding="utf-8").write(json.dumps(res,indent=1))
