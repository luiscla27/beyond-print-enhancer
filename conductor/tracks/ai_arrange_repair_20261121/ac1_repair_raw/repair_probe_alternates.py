#!/usr/bin/env python
"""Phase 2.1 — decide glm's fate + find a fresh-family alternate if needed.
(a) glm on the real 30k arm-C payload with a SMALL max_tokens cap (test the timeout hypothesis);
(b) alternate fresh families probed with the small JSON task, printing RAW on failure (the
    earlier 'NoneType' errors meant choices/message/content was absent, reason unknown)."""
import io, json, os, re, sys, time, urllib.request, urllib.error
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
ARM_C = ("You are a cold, blinded evaluator. Score 64 constructed evidence packets.\n\nCELL ANCHORS (R1-R7):\n"
         + r_anchors.strip() + "\n\nEVIDENCE PACKETS:\n"
         + "\n\n".join("%s:\n%s" % (p, packets[p]) for p in sorted(packets))
         + "\n\nOutput STRICT JSON: {\"vignettes\": {\"<id>\": <1-5 or \"refuse\">}}. Nothing else.")

def call(ep, model, key_name, prompt, max_tokens, timeout=420):
    key = os.environ.get(key_name, "")
    req = urllib.request.Request(ep, data=json.dumps({"model": model, "messages": [{"role": "user", "content": prompt}],
            "temperature": 0, "max_tokens": max_tokens}).encode(), method="POST",
        headers={"Content-Type": "application/json", "Authorization": "Bearer " + key,
                 "HTTP-Referer": "https://reasonix.local", "User-Agent": "Mozilla/5.0 (cold-calibration)"})
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return "OK", r.read().decode("utf-8", "replace"), round(time.time()-t0, 1)
    except urllib.error.HTTPError as e:
        return "HTTP_%d" % e.code, e.read().decode("utf-8", "replace"), round(time.time()-t0, 1)
    except Exception as e:
        return "ERROR", str(e), round(time.time()-t0, 1)

print("--- (a) glm on real arm-C payload, small cap ---")
for cap in (4000, 8000):
    st, body, secs = call("https://api.b.ai/v1/chat/completions", "glm-5.3", "SECONDARY_DEEPSEEK_API_KEY", ARM_C, cap)
    n = 0
    if st == "OK":
        try:
            ch = json.loads(body)["choices"][0]
            c = (ch.get("message") or {}).get("content") or ""
            m = re.search(r'\{.*\}', c, re.DOTALL)
            n = len((json.loads(m.group(0)).get("vignettes") or {})) if m else 0
        except Exception:
            pass
    print("  glm cap=%d -> %s %.1fs parsed=%d/64 head=%s" % (cap, st, secs, n, body[:110].replace("\n", " ")))

print("--- (b) alternate fresh families (small JSON task, raw on failure) ---")
SMALL = 'Reply with STRICT JSON only: {"cells": {"SC-D1.error_resistance": 4}}'
for label, model in (("mistral-large", "mistralai/mistral-large"), ("gpt-5-mini", "openai/gpt-5-mini"),
                     ("glm-4.6", "z-ai/glm-4.6"), ("minimax-m2", "minimax/minimax-m2.5"),
                     ("qwen3.8-max", "qwen/qwen3.8-max-0902")):
    st, body, secs = call("https://openrouter.ai/api/v1/chat/completions", model, "OPEN_ROUTER_API_KEY", SMALL, 64, timeout=120)
    head = body[:160].replace("\n", " ")
    print("  %-14s %-28s -> %s %.1fs %s" % (label, model, st, secs, head))
