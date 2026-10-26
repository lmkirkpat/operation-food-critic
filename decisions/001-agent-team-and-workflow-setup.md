# Decision 001: Start with MSB 341's agent team pattern, trimmed to seven personas, plus Spec Kit and the playbook

**Date:** 2026-10-26
**Status:** Accepted, 2026-10-26. Revisit after the first parallel run.

## Context

This is a solo learning project: an app for rating restaurants and dishes and pooling the
"places to try" lists now spread across Notes, Notion, Instagram and Pinterest (CLAUDE.md). The
builder wants to work the way the MSB 341 Knack build ended up working: a cockpit session
sending work out to personas that run in parallel. Facts that shaped this:

- **Knack's team worked.** Run 2 built shared code plus three features in 96 minutes, against a
  solo estimate of 4 to 5 days, with zero collisions
  (`../lancemk_msb341/discovery/usage-notes/parallel-runs.md`).
- **The portfolio site used the same pattern with different roles.** Its agents came before
  Knack's team (10-12 vs 10-19), so it isn't a carry-over, but it ran the same owner-and-checker
  pattern with three roles of its own, and its tool-based QA gate replaced model-judged evals
  (`../lancemk_msb341/discovery/usage-notes/agent-carry-over.md`).
- **Knack's hooks key on `agent_type`/`agent_id`**, which Claude Code sends for subagent calls
  only. Subagents share the cockpit's `session_id`, so agent-team-kit's locks can't tell them
  apart (Knack `decisions/008`, probed on 2.1.304; this machine runs 2.1.310, so not re-probed yet).
- **The stack is undecided.** Several kit pieces (dev ports, schema lock, pre-push gate, size
  and import guards, release skills) assume a specific stack, and Supabase + pnpm by default.
- **`origin` pointed at the course template repo**, and the Agent tool cuts worktrees from
  `origin/main`. Fixed today: a private `lmkirkpat/operation-food-critic` is `origin`, and the
  template is the fetch-only `template` remote.

## Options considered

1. **Install agent-team-kit wholesale** (`install.sh`). Rejected: Knack's assessment found it
   heavy and stack-specific, its locks key on `session_id`, and its launchers skip permissions.
2. **Copy Knack's `.claude/` as is** (ten personas). Rejected: four are about teaching After
   Effects, and the AE lock guards a resource this project doesn't have.
3. **Copy Knack's hooks and the pattern, rebuild the roster for an app** (chosen).
4. **No team until there's code.** Rejected: research, specs and mockups are the first sprint's
   work, and those are what the team parallelizes best (Knack run 1).

## Decision

**Option 3.** Deciding reason: the owner-and-checker pattern and the hooks survived a change of
project before; the roles are the part that has to change.

What it means:

- **Personas** (`.claude/agents/`): user-researcher, spec-writer, ui-designer, design-reviewer,
  app-builder (Knack's skill-builder and panel-builder merged, since there's one code area),
  reviewer, and qa-auditor (from the portfolio site). File ownership is in
  `.claude/hooks/ownership.json`. Checkers own nothing.
- **App code lives under `product/`**, following the course template. `product/evals/` is kept
  out of app-builder's row for a future eval engineer.
- **Hooks from Knack:** ownership, git guard, `check-branch.mjs`, the identity probe, and their
  tests. Dropped: the AE lock and the ExtendScript guard.
- **Permissions:** auto mode, ask on every push. Vercel goes from deny (Knack never deployed) to
  ask. Deny `.env` reads and actions that reach other people.
- **From agent-team-kit:** stay on main by default, worktree mode for unattended fan-out, the
  `mockup` skill, the working-discipline section in CLAUDE.md, and about a dozen web-relevant
  memory-pack items seeded into this project's Claude memory. Waiting for the stack decision:
  `dev-port`, the schema lock, `pre-push`, the file-size and import guards, and the
  `push`/`stage`/`promote` skills. Skipped: the kit's `spec`/`build-spec` (they write specs to a
  gitignored `.specs/`), the permission-skipping launchers, and team memory (solo project).
- **Specs:** GitHub Spec Kit (`specify init`, v1.0.13), as in Knack `decisions/004`.
- **Playbook:** `/new-project`'s templates replace the course template's interview, decision,
  spec and insights templates. The constitution starts at `.specify/memory/constitution.md`.
- **Numbers** (specs, decisions, interviews, migrations) are handed out by the cockpit and
  checked at merge by `/merge-worktree`.

**Rejected:** see options 1, 2 and 4.
**Still to check:** nothing before the first parallel run (the identity probe passed, see below).

## What would change our mind

- **Probe fails:** if `node .claude/hooks/probe/identity.mjs` fails after an update, then no
  parallel runs until the hooks are fixed. Every hook would otherwise wave subagents through.
  - *2026-10-26 (Claude Code 2.1.310, headless, $0.42):* all three checks passed. The cockpit's
    calls carry no identity; the reviewer's carry `agent_type` and `agent_id`; its
    `SubagentStop` carries the same `agent_id`; all calls share one `session_id`. Clear for the
    first parallel run.
- **Ownership too narrow:** if the ownership hook blocks a write the persona legitimately owns
  more than twice in one run, then fix `ownership.json` and this record together.
- **Bash writes outside a row:** if `check-branch.mjs` finds one at merge, then take Bash from that
  persona or add a check for it.
- **Two agents, one file:** if a merge conflict shows two personas edited the same file, then the
  ownership table has a gap. Log it in `discovery/usage-notes/parallel-runs.md`.
- **Designer and spec-writer loop:** if one screen needs more than two question rounds between
  them, then merge those roles for this project.
- **The team costs more than it saves:** if two parallel runs in a row take longer than the solo
  estimate in `parallel-runs.md`, counting usage-limit stalls, then work solo with the reviewers
  only.
- **Stack decision lands:** then fill in app-builder's and qa-auditor's "In this repo", narrow
  `product/**`, list the shared files in `addOnly`, and revisit the kit pieces that were waiting.
