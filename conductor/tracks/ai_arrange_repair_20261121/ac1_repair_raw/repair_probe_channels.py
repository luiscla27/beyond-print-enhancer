#!/usr/bin/env python
"""Phase 2.1 — cold-panel channel probe for the REPAIR run.

Root cause this probe exists to discharge (MEASURED from temp/scratch/commitC2_metrics.json):
  * qwen, gemini-2.5  -> HTTP_401 "Invalid API key: this is not an OpenRouter API key.
    OpenRouter keys start with sk-or- ..."  => OPEN_ROUTER_API_KEY was NOT in the process
    environment of the C2 run (only SECONDARY_DEEPSEEK_API_KEY legs returned 200). The key
    lives in temp/secrets.env (operator-propagated 2026-09-23); nothing loaded it.
  * glm               -> "Remote end closed connection without response" => transport flake,
    no retry in call_model (single attempt, 420 s timeout).

Fixes applied in the repair harness: load temp/secrets.env for any unset name (never printed),
retry a transient transport error once, and PROBE every channel with a 5-token call before the
first scored call (this file), recording model id + reply so the panel recon can state receipts.

Reports NAME + LENGTH for credentials only; no secret value is ever written to stdout or a file.
"""
import io
import json
import os
import sys
import time
import urllib.error
import urllib.request

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SECRETS = os.path.join(ROOT, "temp", "secrets.env")


def load_secrets():
    """Populate os.environ from temp/secrets.env for names NOT already set. Never prints values."""
    loaded, already, missing = [], [], []
    if not os.path.exists(SECRETS):
        return loaded, already, ["secrets.env ABSENT"]
    for line in io.open(SECRETS, encoding="utf-8", errors="replace").read().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        name, _, val = line.partition("=")
        name = name.strip()
        val = val.strip().strip('"').strip("'")
        if not name or not val:
            continue
        if os.environ.get(name):
            already.append(name)
        else:
            os.environ[name] = val
            loaded.append(name)
    return loaded, already, missing


# Candidates for the cold panel. label, endpoint, model, key name, extra headers, family
CANDIDATES = [
    ("claude", "https://api.b.ai/v1/chat/completions", "claude-sonnet-5.5",
     "SECONDARY_DEEPSEEK_API_KEY", {"User-Agent": "Mozilla/5.0 (cold-calibration)"}, "Anthropic Claude"),
    ("glm", "https://api.b.ai/v1/chat/completions", "glm-5.3",
     "SECONDARY_DEEPSEEK_API_KEY", {"User-Agent": "Mozilla/5.0 (cold-calibration)"}, "Z.ai GLM"),
    ("deepseek-v4.1", "https://api.b.ai/v1/chat/completions", "deepseek-v4.1-flash",
     "SECONDARY_DEEPSEEK_API_KEY", {"User-Agent": "Mozilla/5.0 (cold-calibration)"}, "DeepSeek"),
    ("qwen", "https://openrouter.ai/api/v1/chat/completions", "qwen/qwen-2.5-72b-instruct",
     "OPEN_ROUTER_API_KEY", {"HTTP-Referer": "https://reasonix.local"}, "Alibaba Qwen"),
    ("gemini-2.5", "https://openrouter.ai/api/v1/chat/completions", "google/gemini-2.5-pro",
     "OPEN_ROUTER_API_KEY", {"HTTP-Referer": "https://reasonix.local"}, "Google Gemini"),
]

# Alternates, probed only if a primary family is unreachable (different families, never used
# as a 11-18 / Commit C scorer, so they stay COLD under protocol S1).
ALTERNATES = [
    ("qwen3-max", "https://openrouter.ai/api/v1/chat/completions", "qwen/qwen3-max",
     "OPEN_ROUTER_API_KEY", {"HTTP-Referer": "https://reasonix.local"}, "Alibaba Qwen"),
    ("mistral-large", "https://openrouter.ai/api/v1/chat/completions", "mistralai/mistral-large",
     "OPEN_ROUTER_API_KEY", {"HTTP-Referer": "https://reasonix.local"}, "Mistral"),
    ("kimi-k2", "https://openrouter.ai/api/v1/chat/completions", "moonshotai/kimi-k2",
     "OPEN_ROUTER_API_KEY", {"HTTP-Referer": "https://reasonix.local"}, "Moonshot Kimi"),
    ("gpt-5-mini", "https://openrouter.ai/api/v1/chat/completions", "openai/gpt-5-mini",
     "OPEN_ROUTER_API_KEY", {"HTTP-Referer": "https://reasonix.local"}, "OpenAI"),
    ("bailian-qwen", os.environ.get("BABA_KEY_OPENAI_COMPATIBLE", "https://dashscope.aliyuncs.com/compatible-mode/v1") + "/chat/completions",
     "qwen3-max", "BABA_KEY_API_KEY", {"User-Agent": "Mozilla/5.0 (cold-calibration)"}, "Alibaba Qwen"),
]


def probe(endpoint, model, api_key, extra_headers, retries=2):
    payload = {"model": model, "messages": [{"role": "user", "content": 'Reply with exactly the two characters: OK'}],
               "temperature": 0, "max_tokens": 8}
    data = json.dumps(payload).encode("utf-8")
    headers = {"Content-Type": "application/json", "Authorization": "Bearer " + api_key}
    headers.update(extra_headers)
    last = None
    for attempt in range(retries + 1):
        req = urllib.request.Request(endpoint, data=data, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                body = resp.read().decode("utf-8", errors="replace")
            try:
                parsed = json.loads(body)
                content = parsed["choices"][0]["message"]["content"]
            except Exception:
                content = "<unparsed>"
            return "OK", content.strip()[:60], attempt
        except urllib.error.HTTPError as e:
            last = "HTTP_%d %s" % (e.code, e.read().decode("utf-8", errors="replace")[:180])
            if e.code in (401, 403, 404):
                return "FAIL", last, attempt  # auth/model errors: no point retrying
        except Exception as e:
            last = "TRANSPORT %s" % str(e)[:180]
        time.sleep(2)
    return "FAIL", last, retries


def main():
    loaded, already, _ = load_secrets()
    print("secrets.env: loaded %d name(s) into env: %s" % (len(loaded), ", ".join(sorted(loaded)) or "none"))
    print("secrets.env: already present in env: %s" % (", ".join(sorted(already)) or "none"))
    print("availability (name + length only):")
    for name in ("SECONDARY_DEEPSEEK_API_KEY", "OPEN_ROUTER_API_KEY", "BABA_KEY_API_KEY"):
        v = os.environ.get(name)
        print("  %s: %s" % (name, ("present, len %d" % len(v)) if v else "ABSENT"))
    print()
    results = {}
    for group, items in (("primary", CANDIDATES), ("alternate", ALTERNATES)):
        for label, endpoint, model, key_name, xh, family in items:
            key = os.environ.get(key_name)
            if not key:
                print("[%s] %-14s %-34s -> NO_KEY (%s ABSENT)" % (group, label, model, key_name))
                results[label] = {"group": group, "model": model, "family": family,
                                  "status": "NO_KEY", "detail": key_name + " absent"}
                continue
            status, detail, attempts = probe(endpoint, model, key, xh)
            print("[%s] %-14s %-34s -> %s (attempts=%d) %s" % (group, label, model, status, attempts, detail))
            results[label] = {"group": group, "model": model, "family": family, "endpoint": endpoint,
                              "status": status, "detail": detail, "attempts": attempts,
                              "key_len": len(key)}
    out = os.path.join(ROOT, "temp", "scratch", "repair_panel_probe.json")
    io.open(out, "w", encoding="utf-8").write(json.dumps(results, indent=2))
    print("\nwrote %s" % out)
    ok = sum(1 for v in results.values() if v["status"] == "OK")
    print("reachable: %d/%d" % (ok, len(results)))


if __name__ == "__main__":
    main()
