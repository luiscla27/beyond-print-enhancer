# Candidate I — what a Builder is, and where it runs

## The decision

The brief is explicit: *"You and Managers NEVER implement product code; Builders do, in worktrees
only."* So this Manager needs a working definition of a Builder that (a) is an external Reasonix
process, not an in-context subagent, (b) can write in this worktree, and (c) cannot wreck the
worktree's git state or the parent fleet's tree.

## Options considered

**I1 — In-context subagent units** (`task(run_in_background)` / `run_skill`). Cheap, and violates the
hard rule: the parent fleet's whole architecture is *external* processes, and an in-context unit shares
this Manager's context, so its token spend lands on the Manager's own lane — the budget protocol would
be measuring itself.

**I2 — External `reasonix.exe run`, session dir INSIDE the worktree.** The launch precedent
(`fleet/launch_tracks.py`, `fleet/wait-recover.ps1`) runs sessions with `--dir <workspace>` +
`--add-dir <repo>`, where the workspace lives under `%USERPROFILE%\reasonix-fleet-workspaces\…`. Putting
the session dir inside the worktree means the Builder's own scratch, session files and possible
`--dir` config writes land in the tree that is about to be committed; the guard (`npm run lint`) then
has to lint the Builder.

**I3 — External `reasonix.exe run`, session dir OUTSIDE the repo, worktree as `--add-dir` (ADOPTED):**

```
reasonix.exe run \
  --dir   %USERPROFILE%\reasonix-fleet-workspaces\fleet_delegation_beyond12_28\beyond13\builder_B13-U1 \
  --add-dir C:\luiscla27\projects\dndbeyond-printenhance-beyond13 \
  --permission-mode yolo --max-steps 120 \
  --metrics <sessiondir>\metrics.json \
  --trajectory <sessiondir>\trajectory.jsonl \
  "<task text>"
```

Division of labour, stated so it can be violated visibly: **the Builder writes files; the Manager
commits them.** A Builder never runs `git commit`/`git push` — so AC-7 ("local commits only, no
pushes") has exactly one actor, and the collision-ordered integration queue in deliberation E gets
per-AC commit granularity rather than the Builder's mixed one.

**Lease contention is a measured constraint, not a theory.** `orchestrator_backlog_sweep_20261101`
records it twice: a Manager that keeps running `bash` inside the repo while a worker session is live
starves that worker ("another session is writing to this workspace"). So while a Builder is live this
Manager touches the worktree with READ-ONLY tools only and reads the Builder's growth from its own
session dir; gate commands run after the Builder exits.

## Rejected rivals + cost

- **I1**: cost = the budget protocol measures the wrong agent; the fleet's external-process premise
  (the user's mandate) is silently dropped.
- **I2**: cost = Builder scratch inside the commit set; `npm run lint` scope creep; a `--dir` write
  could dirty a tree we are trying to keep byte-identical between implementation and evidence.
- **I3's risk, accepted**: a session that starts in a directory that is not the repo does not resolve
  this project's `reasonix.toml` defaults (skills/sandbox). Mitigation: the task text names absolute
  paths for the brief and the target files, and the Builder's `--add-dir` grants the worktree; if a
  Builder reports it cannot see a path, that is a handoff, not a Manager improvisation.
