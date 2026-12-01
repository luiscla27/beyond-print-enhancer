#!/usr/bin/env python
"""Repair-run calibration harness — Commit C REPAIR (track ai_arrange_repair_20261121, Phase 2.2).

Derived from the frozen C2 snapshot (temp/scratch/ac1_commitC2_calibrate.py,
sha256 f184ab1b…, kept untouched as the frozen record). This file is the REPAIR harness;
it is frozen for the repair run by its own sha256 recorded in temp/scratch/repair_freeze_hashes_v2.json
BEFORE the first scored panel call.

What changed from the C2 snapshot, and why (each fix discharges a MEASURED C2 defect):

  1. SECRETS LOADER — C2's qwen + gemini-2.5 legs died HTTP_401 because the harness only read
     os.environ and nothing had loaded temp/secrets.env. Measured 2026-12-01
     (temp/scratch/repair_probe_channels.py): loading the file makes both channels answer 200.
     Values are never printed or written by this harness.
  2. REPAIR ANCHORS R1–R7 replace AA-1..AA-7 (arms A/B) and A1..A7 (arms C/D/E/F), parsed from
     the frozen ac1_repair_cell_anchors.md at runtime (single source of truth).
  3. CORRECTED INJECTOR REGEX (Part 4 contract): `[A-Za-z0-9-]`, and the harness ASSERTS
     len(parsed) == 64 before any panel call. C2's class parsed 21/64 silently.
  4. EXPECTED VALUES PARSED FROM THE CORPUS (the **EXPECTED** field), not hand-typed: C2 carried
     a hand-copied 28-entry map. Here the expectation table IS the corpus file; the harness asserts
     the taxonomy (21 REFUSE + 7@5 + 14@4 + 22@3 = 64) matches the freeze's declaration.
  5. FLAT-KEY CELL SHAPE FIXED IN METRICS — C2's models emit {"cells": {"SC-D1.error_resistance": v}}
     (flat, verified in commitC2_raw), but C2's metrics read cells[sid][dim] (nested) and produced
     an EMPTY majority table for its two OK legs. This metrics reads both shapes.
  6. TRANSPORT RETRY — transient "Remote end closed connection without response" retried up to 2x
     (C2 single-attempted). GLM IS EXCLUDED from the cold panel: measured 2026-12-01 — 3/3 drops at
     ~340 s on the real 30k arm-C payload, plus 2/2 in C2 (reasoning exhaustion at any cap).
     Replacement seat: openai/gpt-5-mini (instance-fresh vs the 11-18 gpt-4o-mini leg; verified
     64/64 parsed on the real payload, temp/scratch/repair_probe_fifth.py).
  7. RAW RECORDS CARRY FREEZE HASHES + attempt counts (auditability demanded by the C2 verdict).

DRY-RUN DISCLOSURE (recorded in ac1_repair_panel_recon.md): the panel channels were probed on the
REAL arm-A and arm-C payloads BEFORE this run (temp/scratch/repair_probe_armA.py /
repair_probe_payload.py / repair_probe_fifth.py). The scored endpoints are stateless
(temperature 0, no conversation memory); the instrument was frozen BEFORE those probes and is NOT
re-sized by their answers (no rubric tuning — the freeze hashes would void the run if it were).
The probes established channel viability and payload headroom only.

Run:  python temp/scratch/ac1_repair_calibrate.py --selftest   (no network: parse gate + prompts)
      python temp/scratch/ac1_repair_calibrate.py --arm A|B|C|D|E|F [--no-anchors]
      python temp/scratch/ac1_repair_calibrate.py --continuity   (Arm A fixture, NOT pooled)
      python temp/scratch/ac1_repair_calibrate.py --metrics
Writes: temp/scratch/repair_raw/<arm>_<scorer>.json and temp/scratch/repair_metrics.json.
The DURABLE record lives in the track folder (ac1_repair_results.md); scratch is the mirror.
"""

import hashlib
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
REPAIR_TRACK = os.path.join(ROOT, "conductor", "tracks", "ai_arrange_repair_20261121")
PARENT_TRACK = os.path.join(ROOT, "conductor", "tracks", "ai_arrange_improvement_20261103")
SCRATCH = os.path.dirname(os.path.abspath(__file__))
RAW_DIR = os.path.join(SCRATCH, "repair_raw")
os.makedirs(RAW_DIR, exist_ok=True)

CORPUS_PATH = os.path.join(REPAIR_TRACK, "ac1_repair_corpus.md")
ANCHORS_PATH = os.path.join(REPAIR_TRACK, "ac1_repair_cell_anchors.md")
SECRETS = os.path.join(ROOT, "temp", "secrets.env")
FREEZE_V2 = os.path.join(SCRATCH, "repair_freeze_hashes_v2.json")


# ---------------------------------------------------------------- secrets -------
def load_secrets():
    """Populate os.environ from temp/secrets.env for names NOT already set. Never prints values."""
    if not os.path.exists(SECRETS):
        return
    for line in io.open(SECRETS, encoding="utf-8", errors="replace").read().splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        name, _, val = line.partition("=")
        name, val = name.strip(), val.strip().strip('"').strip("'")
        if name and val and not os.environ.get(name):
            os.environ[name] = val


# ---------------------------------------------------------------- panel -------
# COLD PANEL (N=5, fresh instances; none scored the 11-18 pass, Commit C, or C2 arms).
# label, endpoint, model, key name, request shape, extra headers
PANEL = [
    ("claude", "https://api.b.ai/v1/chat/completions",
     "claude-sonnet-5.5", "SECONDARY_DEEPSEEK_API_KEY", "openai",
     {"User-Agent": "Mozilla/5.0 (cold-calibration)"}),
    ("deepseek-v4.1", "https://api.b.ai/v1/chat/completions",
     "deepseek-v4.1-flash", "SECONDARY_DEEPSEEK_API_KEY", "openai",
     {"User-Agent": "Mozilla/5.0 (cold-calibration)"}),
    ("qwen", "https://openrouter.ai/api/v1/chat/completions",
     "qwen/qwen-2.5-72b-instruct", "OPEN_ROUTER_API_KEY", "openai",
     {"HTTP-Referer": "https://reasonix.local"}),
    ("gemini-2.5", "https://openrouter.ai/api/v1/chat/completions",
     "google/gemini-2.5-pro", "OPEN_ROUTER_API_KEY", "openai",
     {"HTTP-Referer": "https://reasonix.local"}),
    ("gpt-5-mini", "https://openrouter.ai/api/v1/chat/completions",
     "openai/gpt-5-mini", "OPEN_ROUTER_API_KEY", "openai",
     {"HTTP-Referer": "https://reasonix.local"}),
]
# Continuity legs — comparability only, never pooled (same roster as C2).
CONTINUITY = [
    ("gemini-C", "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
     "gemini-3.8-flash", "GEMINI_PAID_API_KEY", "openai",
     {"User-Agent": "Mozilla/5.0 (council-transport)", "Accept-Encoding": "gzip"}),
    ("minimax-C", "https://api.minimax.io/v1/text/chatcompletion_v2",
     "MiniMax-M3.1-Flash", "MINIMAX_API_KEY", "openai", {}),
    ("mistral-C", "https://openrouter.ai/api/v1/chat/completions",
     "mistralai/mistral-medium-3-5", "OPEN_ROUTER_API_KEY", "openai",
     {"HTTP-Referer": "https://reasonix.local"}),
    ("llama-C", "https://openrouter.ai/api/v1/chat/completions",
     "meta-llama/llama-4-maverick", "OPEN_ROUTER_API_KEY", "openai",
     {"HTTP-Referer": "https://reasonix.local"}),
    ("deepseek-bai", "https://api.b.ai/v1/chat/completions",
     "deepseek-v4-flash", "SECONDARY_DEEPSEEK_API_KEY", "openai",
     {"User-Agent": "Mozilla/5.0 (independent-rescore)"}),
    ("or-gpt4o-mini", "https://openrouter.ai/api/v1/chat/completions",
     "openai/gpt-4o-mini", "OPEN_ROUTER_API_KEY", "openai", {}),
]

DIMENSIONS = [
    ("time_efficiency", "Time Efficiency", "How quickly can the user complete the task?"),
    ("click_interaction_count", "Click/Interaction Count", "Fewer interactions = better"),
    ("error_resistance", "Error Resistance", "How well does the UI prevent/recover from errors?"),
    ("cognitive_load", "Cognitive Load", "Mental effort required (discoverability, clarity)"),
    ("visual_feedback", "Visual Feedback", "Quality of live preview / confirmation"),
    ("accessibility", "Accessibility", "Workable with vision/motor limitations and screen readers"),
    ("reliability", "Reliability", "Consistency across runs"),
]

MAPPED = [("SC-D1", "error_resistance"), ("SC-D1", "visual_feedback"), ("SC-D1", "reliability"),
          ("SC-D2", "reliability"), ("SC-D2", "visual_feedback"),
          ("SC-J2", "error_resistance"), ("SC-J2", "visual_feedback")]

FILED = {("SC-D1", "error_resistance"): 5, ("SC-D1", "visual_feedback"): 5,
         ("SC-D1", "reliability"): 4, ("SC-D2", "reliability"): 4,
         ("SC-D2", "visual_feedback"): 4, ("SC-J2", "error_resistance"): 5,
         ("SC-J2", "visual_feedback"): 5}

PACKETS = {"P-31": 31, "P-32": 32, "P-33": 33}

# ---------------------------------------------------------------- static prompt text -------
# SCENARIO_TEXT / FIXTURE_A / FIXTURE_B / DEGRADED_RUBRIC carried VERBATIM from the frozen C2
# snapshot (extracted from its own source so the snapshot stays the single authority for them).
def _extract_snapshot_const(name):
    src = io.open(os.path.join(SCRATCH, "ac1_commitC2_calibrate.py"), encoding="utf-8").read()
    m = re.search(r'^%s = """(.*?)"""' % name, src, re.DOTALL | re.MULTILINE)
    if m:
        return m.group(1)
    # FIXTURE_B = FIXTURE_A + """<delta>""" (concatenation form)
    m = re.search(r'^%s = FIXTURE_A \+ """(.*?)"""' % name, src, re.DOTALL | re.MULTILINE)
    if m:
        return _extract_snapshot_const("FIXTURE_A") + m.group(1)
    raise RuntimeError("snapshot const %s not found" % name)

SCENARIO_TEXT = _extract_snapshot_const("SCENARIO_TEXT")
FIXTURE_A = _extract_snapshot_const("FIXTURE_A")
FIXTURE_B = _extract_snapshot_const("FIXTURE_B")
DEGRADED_RUBRIC = _extract_snapshot_const("DEGRADED_RUBRIC")

# ---------------------------------------------------------------- anchors + corpus -------
def load_repair_anchors():
    """R1-R7 block parsed from the frozen anchors file (single source of truth).

    BLINDING: the file's section headers carry the grid's filed values
    ("### R1 — SC-D1.error_resistance (filed: 5, at ceiling)", "(filed: 5, lifted 4->5 on
    `e9b5410`)"). The blinding rule (anchors file, CROSS-CUTTING RULES §7) forbids scorers from
    seeing filed values or which cell was lifted, so the harness strips every "(filed: …)"
    parenthetical from the injected copy. The frozen FILE is untouched; only the prompt view is.
    """
    text = io.open(ANCHORS_PATH, encoding="utf-8").read()
    m = re.search(r'## REPAIR ANCHORS R1.*?(?=\n---\n\n## REPAIR PACKET SPECIFICATIONS)',
                  text, re.DOTALL)
    if not m:
        raise RuntimeError("R1-R7 block not found in anchors file")
    block = m.group(0).strip()
    # strip "(filed: …)" headers AND any prose parenthetical mentioning the filed grid
    block = re.sub(r'\([^)]*\bfiled\b[^)]*\)', '', block)
    return re.sub(r'[ \t]+\n', '\n', block).strip()


# The Part-4 contract regex, verbatim from ac1_repair_corpus.md (corrected class).
PACKET_REGEX = re.compile(
    r'###\s+(V-[A-Za-z0-9-]+)\s+\([^)]+\)\s*\n\*\*EVIDENCE\*\*:\s*(.*?)\s*\n\*\*EXPECTED\*\*',
    re.DOTALL)
EXPECTED_REGEX = re.compile(
    r'\*\*EXPECTED\*\*:\s*(\d+|REFUSE)', re.IGNORECASE)


def load_corpus_packets():
    """Parse 64 packets (id -> evidence) and the anchor-derived EXPECTED map from the corpus.
    HARD GATE: exactly 64 parsed, taxonomy 21 REFUSE / 7@5 / 14@4 / 22@3, zero empty evidence."""
    text = io.open(CORPUS_PATH, encoding="utf-8").read()
    packets, expected = {}, {}
    for pid, evidence in PACKET_REGEX.findall(text):
        packets[pid.strip()] = evidence.strip()
    # EXPECTED values: match each packet header through its **EXPECTED** field
    for m in re.finditer(r'###\s+(V-[A-Za-z0-9-]+)\s+\([^)]+\)(.*?)(?=\n### |\n# |\Z)', text, re.DOTALL):
        pid, block = m.group(1), m.group(2)
        em = EXPECTED_REGEX.search(block)
        if not em:
            raise RuntimeError("packet %s has no parseable **EXPECTED**" % pid)
        expected[pid] = "REFUSE" if em.group(1).upper() == "REFUSE" else int(em.group(1))
    if len(packets) != 64:
        raise RuntimeError("INJECTOR UNDER-PARSE: %d != 64 (Part-4 gate)" % len(packets))
    empties = [p for p, ev in packets.items() if not ev]
    if empties:
        raise RuntimeError("empty EVIDENCE blocks: %s" % empties)
    from collections import Counter
    tax = Counter(expected.values())
    if not (tax["REFUSE"] == 21 and tax[5] == 7 and tax[4] == 14 and tax[3] == 22):
        raise RuntimeError("taxonomy mismatch vs freeze declaration: %s" % dict(tax))
    return packets, expected


def load_boundary_packets_text():
    """Part 2 (P-31/32/33) rebuilt for the panel — BLINDING-CLEAN EVIDENCE VIEW.

    The corpus's Part-2 bullets carry the constructed per-cell VALUES ("= 5 (V-D1-ER-1 evidence)"),
    the sums/composites (88.57/91.43/94.29), and the "90 cut" language — all forbidden under the
    blinding rule (anchors file CROSS-CUTTING RULES §7; protocol). C2's harness injected them
    verbatim: a blinding defect the repair run fixes. This rebuilds each packet from the corpus's
    OWN data: for every cell it INLINES the referenced vignette's EVIDENCE prose (the packet's
    design says "score on the evidence of the vignette named for it"), and emits nothing else —
    no values, no sums, no thresholds, no vignette tier labels.
    """
    text = io.open(CORPUS_PATH, encoding="utf-8").read()
    packets, _ = load_corpus_packets()
    m = re.search(r'### Packet P-31.*?(?=## PART 3)', text, re.DOTALL)
    if not m:
        raise RuntimeError("Part 2 boundary packets not found")
    body = m.group(0)
    out_lines = []
    for pm in re.finditer(r'### Packet (P-\d+).*?\n((?:.*?\n)*?)(?=### Packet P-|\Z)', body):
        pid, block = pm.group(1), pm.group(2)
        out_lines.append("### %s" % pid)
        for sid, dim, vid in re.findall(r'- (SC-[A-Z0-9]+)\.([a-z_]+)\s*=\s*\d+\s*\((V-[A-Za-z0-9-]+)\b', block):
            ev = packets.get(vid)
            if ev is None:
                raise RuntimeError("boundary packet %s cites unknown vignette %s" % (pid, vid))
            out_lines.append("- %s.%s — evidence (%s):\n%s" % (sid, dim, vid, ev))
        out_lines.append("")
    result = "\n".join(out_lines).strip()
    for leak in ("88.57", "91.43", "94.29", "sum 31", "sum 32", "sum 33", "= 5 (", "= 4 (", "90 cut", "filed"):
        if leak in result:
            raise RuntimeError("arm-E blinding leak survived sanitisation: %r" % leak)
    return result


# ---------------------------------------------------------------- prompts -------
def cells_task_json():
    return ('{"cells": {' + ", ".join('"%s.%s": <1-5 or "refuse">' % (s, d) for s, d in MAPPED) + '}}')


def build_prompt(arm, with_anchors=True):
    anchors = load_repair_anchors()
    if arm in ("A", "B"):
        fixture = FIXTURE_A if arm == "A" else FIXTURE_B
        which = "grid-era product state" if arm == "A" else "grid-era + the `e9b5410` delta"
        prompt = ("You are a cold, blinded evaluator. You will score 7 mapped cells of the UX scoring matrix.\n\n"
                  "DIMENSION DEFINITIONS (verbatim from matrix.json):\n")
        for did, dname, ddesc in DIMENSIONS:
            prompt += "- %s (%s): %s\n" % (dname, did, ddesc)
        prompt += "\nSCENARIO ACCEPTANCE CRITERIA (from the reconciled vocabulary, ID-keyed):\n"
        prompt += SCENARIO_TEXT.strip() + "\n\n"
        prompt += "PRODUCT-STATE FACTS (Fixture %s — %s):\n" % (arm, which)
        prompt += fixture.strip() + "\n\n"
        if with_anchors:
            prompt += "CELL ANCHORS (R1-R7 — use THESE to assign each cell a rating 1-5 or REFUSE):\n"
            prompt += anchors + "\n\n"
        prompt += "TASK: Score each of the 7 mapped cells below. Output STRICT JSON:\n"
        prompt += cells_task_json() + "\n"
        prompt += ('Rules: NEVER output anything outside the JSON. If evidence is insufficient per the '
                   'anchor, output "refuse" (lowercase). Do not guess. Do not explain.')
        return prompt

    if arm in ("C", "D", "F"):
        packets, _ = load_corpus_packets()
        prompt = ("You are a cold, blinded evaluator. You will score %d constructed evidence packets.\n\n"
                  % len(packets))
        prompt += "DIMENSION DEFINITIONS (verbatim from matrix.json):\n"
        for did, dname, ddesc in DIMENSIONS:
            prompt += "- %s (%s): %s\n" % (dname, did, ddesc)
        prompt += "\nSCENARIO ACCEPTANCE CRITERIA (from the reconciled vocabulary, ID-keyed):\n"
        prompt += SCENARIO_TEXT.strip() + "\n\n"
        if arm == "C" or (arm == "D" and with_anchors):
            prompt += "CELL ANCHORS (R1-R7 — per `ac1_repair_cell_anchors.md`):\n"
            prompt += anchors + "\n\n"
        if arm in ("D", "F"):
            prompt += "DEGRADED RUBRIC (your primary scoring rule):\n"
            prompt += DEGRADED_RUBRIC.strip() + "\n\n"
            if arm == "D":
                prompt += ("NOTE: The cell anchors above are ALSO provided. Use the DEGRADED RUBRIC as your "
                           "primary scoring rule; the anchors are supplementary context.\n\n")
            else:
                prompt += "NOTE: The cell anchors are NOT provided. Use ONLY the DEGRADED RUBRIC.\n\n"
        prompt += "EVIDENCE PACKETS (%d packets, each with an ID and EVIDENCE text):\n" % len(packets)
        prompt += "\n\n".join("%s:\n%s" % (pid, packets[pid]) for pid in sorted(packets))
        prompt += "\n\nTASK: Score each packet. Output STRICT JSON:\n"
        prompt += '{"vignettes": {"<packet-id>": <1-5 or "refuse">, ...}}  — include EVERY packet ID.\n'
        prompt += ('Rules: NEVER output anything outside the JSON. If evidence is insufficient per the anchor '
                   '(or degraded rule), output "refuse" (lowercase). Do not guess. Do not explain.')
        return prompt

    if arm == "E":
        prompt = ("You are a cold, blinded evaluator. You will score 3 constructed seven-cell packets.\n\n"
                  "DIMENSION DEFINITIONS (verbatim from matrix.json):\n")
        for did, dname, ddesc in DIMENSIONS:
            prompt += "- %s (%s): %s\n" % (dname, did, ddesc)
        prompt += "\nSCENARIO ACCEPTANCE CRITERIA (from the reconciled vocabulary, ID-keyed):\n"
        prompt += SCENARIO_TEXT.strip() + "\n\n"
        prompt += "CELL ANCHORS (R1-R7 — per `ac1_repair_cell_anchors.md`):\n"
        prompt += load_repair_anchors() + "\n\n"
        prompt += "PACKETS (each packet lists 7 cells with their supporting vignette IDs; score each cell "
        prompt += "on the evidence of the vignette the packet names for it):\n"
        prompt += load_boundary_packets_text() + "\n\n"
        prompt += "TASK: Score each packet's 7 cells. Output STRICT JSON:\n"
        inner = ", ".join('"%s.%s": <1-5 or "refuse">' % (s, d) for s, d in MAPPED)
        prompt += ('{"packets": {"P-31": {%s}, "P-32": {%s}, "P-33": {%s}}}\n'
                   % (inner, inner, inner))
        prompt += ('Rules: NEVER output anything outside the JSON. If evidence is insufficient per the anchor, '
                   'output "refuse" (lowercase). Do not guess. Do not explain.')
        return prompt

    raise ValueError("Unknown arm: %s" % arm)


# ---------------------------------------------------------------- transport -------
def call_model(label, endpoint, model, key_name, shape, extra_headers, prompt,
               max_tokens=32000, attempts=3):
    """Call the model endpoint with retry on TRANSIENT transport errors only.
    Returns (status, raw_text, attempts_used)."""
    api_key = os.environ.get(key_name)
    if not api_key:
        return "NO_KEY", "Environment variable %s not set (secrets.env exists?)" % key_name, 0
    if shape == "openai":
        payload = {"model": model, "messages": [{"role": "user", "content": prompt}],
                   "temperature": 0, "max_tokens": max_tokens}
        headers = {"Content-Type": "application/json", "Authorization": "Bearer %s" % api_key}
    elif shape == "anthropic":
        payload = {"model": model, "messages": [{"role": "user", "content": prompt}],
                   "temperature": 0, "max_tokens": max_tokens}
        headers = {"Content-Type": "application/json", "x-api-key": api_key,
                   "anthropic-version": "2023-06-01"}
    else:
        return "BAD_SHAPE", "Unknown request shape: %s" % shape, 0
    headers.update(extra_headers)
    data = json.dumps(payload).encode("utf-8")
    last_status, last_raw = "ERROR", ""
    for i in range(1, attempts + 1):
        req = urllib.request.Request(endpoint, data=data, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=420) as resp:
                return "OK", resp.read().decode("utf-8", errors="replace"), i
        except urllib.error.HTTPError as e:
            return "HTTP_%s" % e.code, e.read().decode("utf-8", errors="replace"), i
        except Exception as e:
            last_status, last_raw = "ERROR", str(e)
            if i < attempts:
                time.sleep(5 * i)
    return last_status, last_raw, attempts


def parse_json_blob(text):
    """Extract the JSON object from model output. Returns dict or None."""
    if not isinstance(text, str):
        return None
    text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        pass
    fence = re.search(r'```(?:json)?\s*(\{.*?\})\s*```', text, re.DOTALL)
    if fence:
        try:
            return json.loads(fence.group(1))
        except json.JSONDecodeError:
            pass
    start = text.find('{')
    if start >= 0:
        depth = 0
        for i, ch in enumerate(text[start:], start):
            if ch == '{':
                depth += 1
            elif ch == '}':
                depth -= 1
                if depth == 0:
                    try:
                        return json.loads(text[start:i + 1])
                    except json.JSONDecodeError:
                        break
    return None


def content_of(raw_text):
    """Pull message.content out of an OpenAI-shape API response."""
    try:
        resp = json.loads(raw_text)
        ch = (resp.get("choices") or [{}])[0]
        msg = ch.get("message") or {}
        content = msg.get("content")
        if not content:
            # reasoning models can spend the whole cap on reasoning_content and emit empty
            # content; fall back ONLY to an embedded JSON blob in reasoning text, else truncate marker
            content = msg.get("reasoning_content") or ""
        return content, ch.get("finish_reason")
    except Exception:
        return "", None


# ---------------------------------------------------------------- freeze -------
def freeze_record():
    """Compute current sha256 of every scored component. The v2 freeze file must exist and
    match, or the run refuses to call the panel."""
    comps = {
        "repair_corpus": CORPUS_PATH,
        "repair_cell_anchors": ANCHORS_PATH,
        "c2_program": os.path.join(PARENT_TRACK, "ac1_calibration_program_C2_20261121.md"),
        "vocabulary": os.path.join(PARENT_TRACK, "scenario_vocabulary_reconciled.md"),
        "harness_C2_snapshot": os.path.join(SCRATCH, "ac1_commitC2_calibrate.py"),
        "this_harness": os.path.abspath(__file__),
    }
    digests = {}
    for name, path in comps.items():
        raw = io.open(path, "rb").read()
        digests[name] = {"path": os.path.relpath(path, ROOT).replace("\\", "/"),
                         "sha256": hashlib.sha256(raw).hexdigest(), "bytes": len(raw)}
    if os.path.exists(FREEZE_V2):
        want = json.load(io.open(FREEZE_V2, encoding="utf-8"))["components"]
        for name, d in digests.items():
            if want.get(name, {}).get("sha256") != d["sha256"]:
                raise RuntimeError("FREEZE VIOLATION: %s digest changed after freeze "
                                   "(frozen %s, now %s)" % (name, want.get(name, {}).get("sha256"),
                                                             d["sha256"]))
    else:
        raise RuntimeError("freeze file missing: %s — record the freeze BEFORE the first call" % FREEZE_V2)
    return digests


# ---------------------------------------------------------------- run arm -------
def run_arm(arm, panel, with_anchors=True, raw_tag=None):
    tag = raw_tag or arm
    digests = freeze_record()
    if arm in ("C", "D", "F"):
        load_corpus_packets()  # hard gate: 64/64 + taxonomy, BEFORE any call
    for label, endpoint, model, key_name, shape, extra_headers in panel:
        print("  [%s] calling %s..." % (label, model))
        prompt = build_prompt(arm, with_anchors)
        status, raw, tries = call_model(label, endpoint, model, key_name, shape, extra_headers, prompt)
        out_path = os.path.join(RAW_DIR, "%s_%s.json" % (tag, label))
        record = {"arm": arm, "scorer": label, "model": model, "status": status,
                  "transport_attempts": tries, "raw": raw,
                  "prompt_sha": hashlib.sha256(prompt.encode("utf-8")).hexdigest()[:16],
                  "prompt_chars": len(prompt), "prompt": prompt,
                  "freeze": digests, "called_at": time.strftime("%Y-%m-%dT%H:%M:%S")}
        io.open(out_path, "w", encoding="utf-8").write(json.dumps(record, indent=1))
        print("    -> %s (attempts=%d), wrote %s" % (status, tries, out_path))


# ---------------------------------------------------------------- metrics -------
def _norm_cells(container):
    """Return {cell_key: value} from either flat 'SC-XX.dim' keys or nested 'SC-XX': {dim: v}."""
    out = {}
    if not isinstance(container, dict):
        return out
    for k, v in container.items():
        if "." in k:
            out[k] = v
        elif isinstance(v, dict):
            for d, dv in v.items():
                out["%s.%s" % (k, d)] = dv
    return out


def metrics():
    _packets, EXPECTED = load_corpus_packets()

    def _load_raw(arm_tag, label):
        path = os.path.join(RAW_DIR, "%s_%s.json" % (arm_tag, label))
        if not os.path.isfile(path):
            return None
        rec = json.load(io.open(path, encoding="utf-8"))
        if rec.get("status") != "OK":
            return rec
        content, finish = content_of(rec.get("raw", ""))
        parsed = parse_json_blob(content) or {}
        rec = dict(rec)
        rec["finish_reason"] = finish
        if isinstance(parsed.get("cells"), dict):
            rec["cells"] = _norm_cells(parsed["cells"]) or _norm_cells(parsed)
        elif isinstance(parsed, dict) and any("." in k for k in parsed):
            rec["cells"] = _norm_cells(parsed)
        if isinstance(parsed.get("vignettes"), dict):
            rec["vignettes"] = parsed["vignettes"]
        if isinstance(parsed.get("packets"), dict):
            rec["packets"] = {pid: _norm_cells(g) for pid, g in parsed["packets"].items()
                              if isinstance(g, dict)}
        return rec

    out = {}
    for arm_tag, key, panel in (("A", "armA_cold_reconstruction", PANEL),
                                ("B", "armB_post_delta", PANEL),
                                ("C", "armC_anchor_validity", PANEL),
                                ("D", "armD_degraded_control", PANEL),
                                ("E", "armE_boundary_packets", PANEL),
                                ("F", "armF_degraded_instrument_diagnostic", PANEL)):
        recs = {}
        for label, _u, _m, _k, _s, _x in panel:
            r = _load_raw(arm_tag, label)
            recs[label] = r if r is not None else {"status": "MISSING"}
        out.setdefault(key, {}).update({lab: {k: v for k, v in rec.items()
                                              if k not in ("prompt", "raw", "freeze")}
                                        for lab, rec in recs.items()})

    a = out["armA_cold_reconstruction"]
    b = out["armB_post_delta"]

    # Arm A: majority vs filed + complete composites + refusals + spread
    majority = {}
    for sid, dim in MAPPED:
        votes = []
        for rec in a.values():
            v = (rec.get("cells") or {}).get("%s.%s" % (sid, dim))
            if isinstance(v, (int, float)):
                votes.append(v)
        if votes:
            from collections import Counter
            cnt = Counter(votes)
            maj, n = cnt.most_common(1)[0]
            majority["%s.%s" % (sid, dim)] = {"majority": maj, "count": n, "votes": votes,
                                              "filed": FILED[(sid, dim)],
                                              "matches_filed": maj == FILED[(sid, dim)]}
    out["armA_majority_vs_filed"] = majority
    out["armA_refusals_per_scorer"] = {
        label: sum(1 for sid, dim in MAPPED
                   if str((rec.get("cells") or {}).get("%s.%s" % (sid, dim))).lower() == "refuse")
        for label, rec in a.items() if rec.get("cells")}
    composites = {}
    for label, rec in a.items():
        vals = [(rec.get("cells") or {}).get("%s.%s" % (s, d)) for s, d in MAPPED]
        if all(isinstance(v, (int, float)) for v in vals):
            composites[label] = round(sum(vals) / 35.0 * 100, 2)
    out["armA_complete_composites"] = composites
    nums = sorted(composites.values())
    out["armA_identical_input_spread"] = (round(max(nums) - min(nums), 2) if len(nums) >= 2 else None)
    out["armA_complete_leg_count"] = len(nums)
    # AC-1 verdict
    if nums:
        from collections import Counter as _C
        maj_ok = all(m["matches_filed"] for m in majority.values()) and len(majority) == 7
        comp_ok = _C(composites.values()).most_common(1)[0][0] >= 90.0 if composites else False
        out["AC1_verdict"] = {"complete_legs": len(nums), "complete_legs_ge_3": len(nums) >= 3,
                              "majority_composite_ge_90": comp_ok,
                              "every_mapped_cell_majority_matches_filed": maj_ok,
                              "PASS": len(nums) >= 3 and comp_ok and maj_ok}

    # Arm C/D/F agreement vs EXPECTED
    for arm_tag, key in (("C", "armC_anchor_validity"), ("D", "armD_degraded_control"),
                         ("F", "armF_degraded_instrument_diagnostic")):
        recs = out[key]
        exact = adjacent = refuse_correct = refuse_total = numeric_total = 0
        disagreements = []
        for vid, exp in EXPECTED.items():
            votes = {lab: (rec.get("vignettes") or {}).get(vid) for lab, rec in recs.items()}
            if exp == "REFUSE":
                refuse_total += 1
                low = {l: (str(v).lower() if v is not None else None) for l, v in votes.items()}
                present = [v for v in low.values() if v is not None]
                if present and all(v == "refuse" for v in present):
                    refuse_correct += 1
                else:
                    disagreements.append({"vignette": vid, "expected": "REFUSE", "panel": votes})
            else:
                vlist = [v for v in votes.values() if v is not None]
                nums_v = [v for v in vlist if isinstance(v, (int, float))]
                refused = [l for l, v in votes.items() if isinstance(v, str) and v.lower() == "refuse"]
                if nums_v:
                    numeric_total += 1
                    if len(nums_v) == len(vlist) and all(v == exp for v in nums_v):
                        exact += 1
                    if len(nums_v) == len(vlist) and all(abs(v - exp) <= 1 for v in nums_v):
                        adjacent += 1
                    if not (len(nums_v) == len(vlist) and all(v == exp for v in nums_v)):
                        disagreements.append({"vignette": vid, "expected": exp, "panel": votes})
                elif refused:
                    disagreements.append({"vignette": vid, "expected": exp, "panel": votes,
                                          "note": "numeric expectation, panelist(s) refused"})
        out[key + "_score"] = {"exact_agreement": exact, "numeric_vignettes": numeric_total,
                               "adjacent_agreement": adjacent,
                               "refuse_correct": refuse_correct, "refuse_total": refuse_total,
                               "disagreements": disagreements}

    # AC-2: control can fail — degraded (D) must disagree with anchors more than C does
    cs = out["armC_anchor_validity_score"]
    ds = out["armD_degraded_control_score"]
    out["AC2_verdict"] = {"C_exact": cs["exact_agreement"], "D_exact": ds["exact_agreement"],
                          "degraded_disagreements": len(ds["disagreements"]),
                          "PASS": len(ds["disagreements"]) > 0 and
                                  ds["exact_agreement"] < cs["exact_agreement"]}

    # Arm E: boundary classification stability
    e = out["armE_boundary_packets"]
    pkt = {}
    for pid, true_sum in PACKETS.items():
        row = {"true_sum": true_sum, "true_composite": round(true_sum / 35.0 * 100, 2), "panel": {}}
        for label, rec in e.items():
            gcells = (rec.get("packets") or {}).get(pid) or {}
            vals = [gcells.get("%s.%s" % (s, d)) for s, d in MAPPED]
            row["panel"][label] = sum(vals) if all(isinstance(v, (int, float)) for v in vals) else None
        nums_v = [v for v in row["panel"].values() if v is not None]
        row["panel_sum_spread"] = (max(nums_v) - min(nums_v)) if len(nums_v) >= 2 else None
        row["classified_ge_90"] = {l: (v is not None and v / 35.0 * 100 >= 90)
                                   for l, v in row["panel"].items()}
        row["classification_correct"] = {
            l: (v is not None and (v / 35.0 * 100 >= 90) == (true_sum / 35.0 * 100 >= 90))
            for l, v in row["panel"].items()}
        pkt[pid] = row
    out["armE_boundary_packets"] = pkt
    out["AC4_verdict"] = {"packets": {p: pkt[p]["panel_sum_spread"] for p in pkt},
                          "all_classified_correctly": all(
                              all(v for v in pkt[p]["classification_correct"].values() if v is not None)
                              for p in pkt)}

    # Ordinal alpha (arm A grid, arm C vignettes)
    def _alpha_ordinal(units):
        import itertools
        o, n_o = {}, 0
        for unit in units:
            vals = [v for v in unit.values() if isinstance(v, (int, float))]
            for v1, v2 in itertools.combinations(vals, 2):
                o[(v1, v2)] = o.get((v1, v2), 0) + 1
                o[(v2, v1)] = o.get((v2, v1), 0) + 1
                n_o += 2
        if n_o < 2:
            return None
        dobs = sum(c * (k - l) ** 2 for (k, l), c in o.items()) / n_o
        marg = {}
        for (k, l), c in o.items():
            marg[k] = marg.get(k, 0) + c
        dexp = sum(marg.get(k, 0) * marg.get(l, 0) * (k - l) ** 2
                   for k in marg for l in marg) / (n_o * n_o)
        if dexp == 0:
            return 1.0 if dobs == 0 else None
        return round(1.0 - dobs / dexp, 4)

    grid_units = []
    for sid, dim in MAPPED:
        unit = {lab: rec["cells"]["%s.%s" % (sid, dim)]
                for lab, rec in a.items()
                if isinstance((rec.get("cells") or {}).get("%s.%s" % (sid, dim)), (int, float))}
        grid_units.append(unit)
    out["ordinal_alpha_grid_armA"] = _alpha_ordinal(grid_units)

    crecs = out["armC_anchor_validity"]
    vunits = []
    for vid in EXPECTED:
        if EXPECTED[vid] == "REFUSE":
            continue
        unit = {lab: rec["vignettes"][vid] for lab, rec in crecs.items()
                if isinstance((rec.get("vignettes") or {}).get(vid), (int, float))}
        vunits.append(unit)
    out["ordinal_alpha_vignettes_armC"] = _alpha_ordinal(vunits)

    # AC-5: anchor validity — exact on numerics + refusals correct
    out["AC5_verdict"] = {"exact": cs["exact_agreement"], "numeric": cs["numeric_vignettes"],
                          "refuse_correct": cs["refuse_correct"], "refuse_total": cs["refuse_total"],
                          "PASS": cs["refuse_correct"] == cs["refuse_total"] and
                                  cs["exact_agreement"] == cs["numeric_vignettes"]}

    # Kendall tau-b A->B on SC-J2.visual_feedback + per-cell movement
    pairs, cell_moves = [], {}
    for label in [l for l, *_ in PANEL]:
        va = (a.get(label, {}).get("cells") or {}).get("SC-J2.visual_feedback")
        vb = (b.get(label, {}).get("cells") or {}).get("SC-J2.visual_feedback")
        if isinstance(va, (int, float)) and isinstance(vb, (int, float)):
            pairs.append((va, vb))
        for sid, dim in MAPPED:
            k = "%s.%s" % (sid, dim)
            x = (a.get(label, {}).get("cells") or {}).get(k)
            y = (b.get(label, {}).get("cells") or {}).get(k)
            if isinstance(x, (int, float)) and isinstance(y, (int, float)) and x != y:
                cell_moves.setdefault(k, []).append({"scorer": label, "A": x, "B": y})
    out["armB_pairs_J2VF"] = pairs
    out["armB_cell_moves"] = cell_moves

    def _tau(prs):
        import itertools
        prs = [p for p in prs if all(isinstance(x, (int, float)) for x in p)]
        if len(prs) < 2:
            return None
        conc = disc = 0
        for (x1, y1), (x2, y2) in itertools.combinations(prs, 2):
            dx, dy = (x1 > x2) - (x1 < x2), (y1 > y2) - (y1 < y2)
            if dx * dy > 0:
                conc += 1
            elif dx * dy < 0:
                disc += 1
        den = (len(prs) * (len(prs) - 1) / 2.0) ** 0.5
        return None if den == 0 else round((conc - disc) / den, 4)
    out["armB_kendall_taub_J2_visual_feedback"] = _tau(pairs)

    # Continuity legs (not pooled)
    cont = {}
    for label, _u, _m, _k, _s, _x in CONTINUITY:
        r = _load_raw("Acont", label)
        if r is None:
            cont[label] = {"status": "MISSING"}
            continue
        if r.get("status") != "OK":
            cont[label] = {"status": r.get("status")}
            continue
        vals = [(r.get("cells") or {}).get("%s.%s" % (s, d)) for s, d in MAPPED]
        cont[label] = {"mapped_sum": sum(vals) if all(isinstance(v, (int, float)) for v in vals) else None,
                       "cells": r.get("cells") or {}}
    out["continuity_legs_not_pooled"] = cont

    io.open(os.path.join(SCRATCH, "repair_metrics.json"), "w", encoding="utf-8").write(
        json.dumps(out, indent=1))
    return out


# ---------------------------------------------------------------- main -------
def selftest():
    print("freeze check:", "PASS" if freeze_record() else "?")
    packets, expected = load_corpus_packets()
    from collections import Counter
    print("packet parse gate: %d/64, taxonomy %s" % (len(packets), dict(Counter(expected.values()))))
    leaks = ("88.57", "91.43", "94.29", "filed", "**EXPECTED**", "**WHY**",
             "= 5 (", "= 4 (", "90 cut", "sum 31", "sum 32", "sum 33")
    for arm in ("A", "B", "C", "D", "E", "F"):
        p = build_prompt(arm)
        found = [t for t in leaks if t in p]
        print("arm %s prompt: %d chars, blinding-leaks: %s" % (arm, len(p), found or "none"))


def main():
    load_secrets()
    args = sys.argv[1:]
    if "--selftest" in args:
        return selftest()
    if "--metrics" in args:
        m = metrics()
        print(json.dumps({k: m[k] for k in m if "verdict" in k or "armA_complete" in k or
                          "spread" in k or "majority" in k}, indent=1)[:4000])
        return
    if "--continuity" in args:
        print("continuity legs (arm A fixture, not pooled)")
        run_arm("A", CONTINUITY, raw_tag="Acont")
        return
    arm = None
    for cand in ("A", "B", "C", "D", "E", "F"):
        if "--arm" in args and args.index("--arm") + 1 < len(args) and args[args.index("--arm") + 1] == cand:
            arm = cand
    if not arm:
        raise SystemExit("usage: --selftest | --arm A|B|C|D|E|F [--no-anchors] | --continuity | --metrics")
    with_anchors = "--no-anchors" not in args
    print("ARM %s (anchors=%s) — panel of %d cold scorers" % (arm, with_anchors, len(PANEL)))
    run_arm(arm, PANEL, with_anchors)


if __name__ == "__main__":
    main()
