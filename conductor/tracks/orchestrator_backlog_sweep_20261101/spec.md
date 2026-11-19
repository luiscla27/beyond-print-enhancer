# Spec — `orchestrator_backlog_sweep_20261101` (fleet DECK, not a work track)

This folder is a dispatch deck, not a conductor work track: it holds the running ledger
(`TRACE.md`), the per-card task texts (`prompts/`), budget handoffs (`handoffs/`) and session
reports (`reports/`). It has no plan whose boxes could be ticked, and this file exists for ONE
reason: a deck with no declared closing condition reads to the debt index as UNDECLARED debt
forever, and the honest alternative is to write down what would end it.

Registered properly 2026-11-19 by `closeout_sweep_20261119` Phase 1 — before that its registry
row was a literal `### orchestrator_backlog_sweep_20261101 — ...` placeholder with no status, no
owner and no closing condition, which the guard reported as `unregistered … (no closing
condition)` for 17 days.

## Acceptance Criteria

None. A deck has no acceptance criteria of its own — it succeeds when the queue it serves is
empty or when the operator retires it. Claiming an AC set here would invent a measurement the
deck cannot produce.

## Carried

- owner: operator (the deck is operator-spawned; one external `reasonix run` session per card, sequential by mandate); closes on: every BEYOND card the deck was built to burn down is closed in the tracker, OR the deck is retired — receipt is the terminal entry in `TRACE.md` (all deck phases landed, or a dated `RETIRED` line naming why the remainder was dropped).
