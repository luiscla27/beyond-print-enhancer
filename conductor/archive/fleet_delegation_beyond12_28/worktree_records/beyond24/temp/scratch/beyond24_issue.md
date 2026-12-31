# BEYOND-24 — rotate + keyboard-nudge round trips unwitnessed

**Card (verbatim class, from `conductor/archive/e2e_goalgrounded_recert_20261101/final_report.md`):**

> | BEYOND-24 | rotate + keyboard-nudge round trips unwitnessed | Minor |

State=Triage, Kind=Defect, Type=Task, msf_key prefix `BEYOND-CERT-…-20261101-GOALGROUNDED-RECERT`.
Filed because the goal-grounded recert's unprimed control arm never saw a rotate or a keyboard-nudge
ROUND TRIP on camera.

**The card's own closure rule (verbatim, same report):**

> Each issue's acceptance criteria are verification-gated: the class must be re-reproduced by this
> project's own e2e verification (the judge record is filing evidence, not closure evidence) plus
> attached closure artifacts.

**Manager track:** `conductor/tracks/beyond24_rotate_keyboard/` (M-24, fleet
`fleet_delegation_beyond12_28`), worktree `C:/luiscla27/projects/dndbeyond-printenhance-beyond24`,
branch `beyond24_rotate_keyboard` off `master_nov04`.

**Manager acceptance criteria (metadata.json, sealed at creation):**

- AC-1 track folder (metadata.json, spec.md, plan.md)
- AC-2 registered in `conductor/tracks.md`
- AC-3 Builders per per-AC unit; `fleet_progress.jsonl` appended per completed unit
- AC-4 Builder budgets monitored (poll every 3 turns); YELLOW/RED interrupt + handoff tested
- AC-5 guard suite green in the worktree: `npm run lint` + unit + e2e
- AC-6 all BEYOND ACs measured (command + count), worktree integration-ready
- AC-7 local commits only; no pushes
