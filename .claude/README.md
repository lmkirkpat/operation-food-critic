# Agent team setup

Seven Claude Code subagents that research, spec, design, build and check work in parallel. Your
main session is the **cockpit**: it sends work out and merges it back. The setup is carried over
from MSB 341 (Knack), whose team ran three parallel runs in Sprint 3. The portfolio site showed
the same pattern working in a second stack.

Why it's shaped this way: `decisions/001`. This file is the how-to.

## How it works, in four rules

1. **One owner per set of files.** Each persona writes only its own files, so parallel agents
   don't collide and nobody checks their own work. A hook enforces this.
2. **The cockpit runs the show.** Subagents can't start other subagents. Your main session sends
   work out, hands out numbers (spec, decision, migration), merges branches, and pushes when you
   ask. Subagents never push, merge or rebase. A hook enforces that too, and every push the
   cockpit makes stops and asks you first.
3. **Builders work in their own git worktree** when others run at the same time, and commit on
   their own branch. The cockpit merges with `/merge-worktree`.
4. **One agent at a time on a shared single resource.** There isn't one yet. Once the stack
   decision adds a local database, migrations become one: only the cockpit or the named
   shared-code owner adds a migration in a wave.

## The team

| Persona | Model | Does | Writes |
|---|---|---|---|
| `user-researcher` | Sonnet | Evidence, competitors (Beli first), usage sessions | `discovery/`, `design/usability-tests/` |
| `spec-writer` | Opus | Specs, plans, tasks (Spec Kit) | `specs/` |
| `ui-designer` | Opus | Flows, states, mockups | `design/mockups/`, `.mockups/` |
| `design-reviewer` | Opus | Reviews designs and built screens | nothing (read only) |
| `app-builder` | Opus | App code and its tests | `product/` (not `product/evals/`), `tasks.md` ticks |
| `reviewer` | Opus | Reviews branches against spec and decisions | nothing (read only, runs tests) |
| `qa-auditor` | Sonnet | Build, lint, tests, Lighthouse, widths | nothing (read only, runs tools) |

The exact paths are in `hooks/ownership.json`, which is what the hook reads. Left out on
purpose: MSB 341's curriculum researcher and designer (nothing to teach here), and its eval
engineer. Copy the eval engineer from `../lancemk_msb341/.claude/agents/eval-engineer.md` the
day an AI feature is specced.

## What's in this folder

| Path | What it is |
|---|---|
| `agents/*.md` | The personas. Each ends with an **In this repo** section, the only project-specific part |
| `hooks/ownership.mjs` + `ownership.json` | Blocks a subagent's `Write`/`Edit` outside its row. The cockpit isn't restricted |
| `hooks/git-guard.mjs` | Blocks blanket `git add`, `commit -a`, `reset --hard`, `clean -f`, `stash` and force-push for everyone on the shared tree. Blocks push, merge, rebase, removing worktrees, deleting branches, and switching branches in the shared tree for subagents. Makes every cockpit push ask you |
| `hooks/check-branch.mjs` | Run at merge: lists files a branch changed outside its persona's row (catches writes through Bash, which the ownership hook can't see), and existing shared files changed by anyone but the shared-code owner |
| `hooks/probe/identity.mjs` | Checks that hooks can still tell agents apart |
| `hooks/test/` | Unit tests for the hooks |
| `settings.json` | Wires the hooks in, plus the permission rules: auto mode, ask before `git push` and any Vercel action, deny `.env` reads and actions that reach other people (email, sharing, deleting) |
| `skills/merge-worktree/` | The cockpit's merge: ownership check, number check, one branch at a time, never pushes |
| `skills/mockup/` | Throwaway hi-fi HTML mockups in the gitignored `.mockups/` (from agent-team-kit) |
| `skills/speckit-*` | Spec Kit (`specify init`, v1.0.13) |
| `skills/sprint-plan`, `skills/sprint-review` | Sprints for a personal project: 1 to 3 weeks, learning goals instead of course axes, agent-team stats in each review |
| `skills/learn` | The MSB 341 course book tutor, kept for concepts that come up while building |

All hooks use Node built-ins only and **fail closed**. If a hook can't read its input, it blocks
the call and says why. Every `PreToolUse` hook also has `"onFailure": "block"`, so a crash, a
timeout or a missing `node` blocks the call too.

Dropped from MSB 341: the After Effects lock and the ExtendScript guard. If one shared thing
appears that two agents mustn't drive at once (a local database during migrations, a simulator),
copy `ae-lock.mjs` from `../lancemk_msb341/.claude/hooks/`, point its matcher at that tool, and
add its `SubagentStop` release.

## Check it works

```bash
node --test .claude/hooks/test/*.test.mjs   # unit tests, free
node .claude/hooks/probe/identity.mjs       # one headless run, about $0.50
```

The probe answers the question everything depends on: do hooks still get `agent_type` and
`agent_id` for a subagent's calls, and nothing for the cockpit's? Subagents share the cockpit's
`session_id`, so identity is the only way to tell them apart. If a Claude Code update stops
sending it, every hook silently waves subagents through. **Run the probe before each sprint's
first parallel run and after updating Claude Code.** If it fails, no parallel runs until it's
fixed.

To see the hooks are loaded in a session, run a harmless `echo "git reset --hard"`. The git guard
should block it (it matches text, not what actually runs).

## Run a parallel job

1. **Plan in the cockpit.** Decide the pieces, which persona does each, and hand out every number
   (spec `004`, decision `005`, migration `0003`) in the prompt. Numbers that agents take
   themselves collide.
2. **Commit and push first.** `git status --short` should be empty. The Agent tool's worktree
   is a fresh checkout of `origin/main`, not your local `main`. So unpushed commits and
   uncommitted edits never reach it, and a subagent's edits aren't covered by `/rewind`: the
   commit is the way back. If you can't push (you're working on a feature branch), give every
   prompt the base commit and tell the agent to check `git log -1` against it before starting.
3. **Order by dependency.** Start a mockup only after the spec it shows exists, and a builder
   only after both are approved and merged. In MSB 341 run 1, a mockup and its spec ran at the
   same time, and all 6 blocking review findings were mismatches between them.
4. **Stagger the launches. Start small:** one Opus agent, plus Sonnet ones (researcher, QA) if
   needed. Launch the next agent when one hands back. In MSB 341, nine Opus agents in 13 minutes
   stalled for 80 minutes on the usage limit. Three at once stalled for 3h40m. Even one Opus
   agent alone ran the window out twice overnight. Critical path first.
5. **Name one shared-code owner** for each build wave: the one branch that may change existing
   shared files (layout, data access, design tokens). Every other builder only adds files, and
   hands back any change it needs to a shared file as a request. Build and merge the shared
   pieces first, review them, then start the parallel builders. List the shared files in
   `ownership.json` › `addOnly`, and `check-branch.mjs` enforces it at merge.
6. **Spawn every persona that has Bash in a worktree** (`isolation: "worktree"`): app-builder,
   spec-writer, reviewer and qa-auditor. The ownership hook can't see a write made through
   Bash. The merge check can, but only on a branch. Personas without Bash (researcher, designers)
   can share the main tree.
7. **Worktree agents commit as they go.** In MSB 341 run 3, a cleaned-up worktree lost an agent's
   uncommitted work.
8. **Gate before merge:** `qa-auditor` (tools), then `reviewer` (spec and decisions), then
   `design-reviewer` for any screen. Then merge one branch at a time with
   `/merge-worktree <branch> <persona>`. It stops on conflicts and on files outside the persona's
   row instead of guessing.
9. **Write down time and quality** in `discovery/usage-notes/parallel-runs.md` while the run
   happens. Take times from launch, hand-back and commit times, never from what agents report.

## Lessons so far

These come from MSB 341's team (`../lancemk_msb341/discovery/usage-notes/parallel-runs.md`,
`portfolio-carry-over.md`, its `decisions/007` and `008`), not from a general guide.

- **Rules in prompts get broken; rules in tools don't.** Every hard rule (ownership, one agent on
  the shared resource, no push) started as a prompt line, an audit showed each could be broken,
  and each became a hook.
- **Key on `agent_id`, not `session_id`.** Kits built for one terminal per agent key on
  `session_id`, but subagents in one cockpit all share it.
- **A checker never edits what it checks.** A review or baseline means something only because
  the builder can't touch it.
- **Personas don't carry over between projects, but the pattern does.** Owners and read-only
  checkers, plus the spec → approve → build → review → human-merge loop, worked in both an
  After Effects plugin and an Astro site. The roles had to be rebuilt each time.
- **When "done" can be measured, measure it with tools.** On the portfolio site, Lighthouse,
  lint and widths replaced model-judged checks, and its checkers caused 14 fix commits before
  human review.
- **Shared lists are merge hot spots.** Ten builders adding to one array means a conflict on
  every merge. Give each feature its own file and have an index find it. And no shared test may
  enumerate the things each builder adds (in MSB 341, one such test broke every new skill).
- **Subagents hand back; they don't ask.** A subagent can't wait for your answer, so each
  persona is told to stop and report what it needs instead.
- **Agents misreport their own time, by 6 to 10x** ("3 hours" was 28 minutes). Clock and commit
  times only.
- **Parallel research that agrees independently is stronger evidence** than one researcher saying
  the same thing.
- **Review shared code before the parallel builders start.** In MSB 341 run 2, two findings from
  that review would have broken two features at once.
- **Two cockpits in one tree aren't covered.** The ownership hook only restricts subagents, so
  don't run a second main session that edits `.claude/` or decisions during a run.
- **The git guard matches strings.** It blocked a heredoc that only contained the text of a hard
  reset. Harmless, but don't read a block as proof the command would have run.
- **Test hook behavior with a probe, not by trusting the docs.** Every question about hook input
  was settled by a headless run with a logging hook, for well under $1.
- **Payoff, when it works:** MSB 341 run 2 built shared code plus three features in 96 minutes,
  against a solo estimate of 4 to 5 days, with zero collisions.
