# Sprint 1 Review

**Planned:** 2026-10-26 to 2026-11-08 (2 weeks). **Reviewed:** 2026-11-14 (6 days after the planned end)
**Sessions reviewed:** 4 across 1 project (Claude Code 4, Codex 0; 0 sessions excluded at your request). One of the 4 is this review session, from 2026-11-14.
**Not visible to this review:** Instagram and Notion (the source apps for the pooled list, and the AI pull that compiled it), and using Beli on real restaurants.

## Against your plan

**Goal was:** All my saved restaurants pooled in one place, a dev stack decided, a general feature
list that will guide my development, and rough mockups (wireframe or ASCII) for basic app flows.
The plan did not change during the sprint.

| Done looks like | Status | Evidence |
|---|---|---|
| Pooled list of every saved restaurant from Notes, Notion, Instagram and Pinterest (about 30), in the repo | met | `ba336e8` (2026-11-03): `discovery/saved-places.md` and `.csv`, 106 places (90 Instagram, 18 Notion). Notes and Pinterest had none. |
| Stack decision recorded in `decisions/002` | not met | `decisions/` holds only the template and `001`. |
| General feature list in `specs/` | not met | `specs/` holds only the two templates. |
| Rough mockups of at least 3 flows in `design/mockups/` | not met | `design/mockups/` holds only `.gitkeep`. |

The Beli side-by-side was not part of "done looks like" but was in CLAUDE.md's next steps. Its
script was written (`1e390fc`, 2026-10-26) and revised for the pooled data (`5fdb338`,
2026-11-03). `discovery/usage-notes/beli-2026-10-26.md` still says "run not yet done" and its
write-up section is empty. You report using Beli on real restaurants outside these sessions; no
results from that are in the repo.

## App progress

There is no app code yet. Nothing under `product/`. This was a research and setup sprint. The
real data that now exists is the pooled list of 106 saved places.

## When you worked

5 of the sprint's 14 days had activity: Oct 26, Oct 28, Oct 29, Nov 2 and Nov 3 (local time).
Oct 26 had 16 prompts and 5 commits. Oct 28 and Oct 29 had one prompt each, both asking what was
next. Nov 2 evening and Nov 3 midday had 9 prompts and 3 commits. There was no activity from
Nov 4 to Nov 8, the last five days of the sprint, or from Nov 9 to Nov 13.

## Where you got stuck

No long runs of retries in the sessions. The one retry was on Nov 2: a "go again" after the first
attempt at reading the compiled `.xlsx` of saved places. It ended with the list committed on
Nov 3. The other stall was not in a session: on Nov 3 the Beli script was committed with the
plan to run it that night, and no session or commit followed until today.

## What took the most time

By prompt volume, Oct 26 (16 prompts, about 50 minutes from first to last prompt): repo setup,
the sprint skill rename, writing the sprint plan, and parallel run 1. Second, the pooling work on
Nov 2 and Nov 3 (9 prompts, spread over about 4.5 hours of session time on Nov 2 evening, plus
about 7 minutes on Nov 3). The AI pull itself, about 15 minutes by your report, ran outside these
sessions.

## Agent team

| Run | Agents launched | Wall-clock vs solo estimate | Stalls | Guard blocks | Merge conflicts | Redo rounds |
|---|---|---|---|---|---|---|
| Run 1 (2026-10-26): Beli desk research, import sources, alternatives | 2 user-researcher (Sonnet), no worktrees | 3¾ min vs 1 to 2 hours | 0 | 0 | 0 | 0 |

The run is logged in `discovery/usage-notes/parallel-runs.md`. The scan shows 2 user-researcher
subagent calls, matching the log. No other personas ran.

## Builder tools you used

| Tool | What it is | What you used this sprint |
|---|---|---|
| Skills, project and playbook | Packaged instructions for a kind of task | side-by-side (1) |
| Skills, sprint and learning | Sprint planning, review and course tutor skills | sprint-plan (1), review-sprint (1, this review) |
| Plugins | Add-on packs of skills or agents | not used |
| Slash commands | Commands typed with `/` | review-sprint (1), clear (1) |
| Hooks | Scripts that run before or after tool calls | PreToolUse:Bash ran 5 times, blocked 0 |
| Subagents, named | Personas in `.claude/agents` | user-researcher (2) |
| Subagents, built-in | Agents that ship with Claude Code, such as Explore | not used |
| Plan mode | A mode where Claude proposes a plan before editing | not used |
| Permission mode | How tool calls are approved | bypassPermissions (29 turns) |
| Permission prompts and denials | Prompts you answered, calls denied | approved at a prompt (5), approved and saved a rule (2), denied 0 |
| Where sessions ran | Terminal, IDE, desktop or web | terminal or IDE, interactive (4) |
| Worktrees | Separate git checkouts for parallel agents | not used |
| Memory and instructions | Files loaded into each session | CLAUDE.md loaded 4 times, MEMORY.md 3 times; CLAUDE.md edited 5 times |
| Reaching outside the repo | Service CLIs, MCP servers, direct API calls | gh (3); no MCP servers, no direct API calls |

Not used this sprint: plugins, built-in subagents, plan mode, worktrees, MCP servers and direct
API calls. Counts include this review session.

Scan version: sprint_scan 2026-10-26-ofc.

## Learning sessions

None logged this sprint.

## Learning goal

**Building an app end to end.** The work was the first stage of an app (repo setup, gathering
the real data, competitor research), which matches the plan's learning goal.

---

## Your retro

*Your own answers, recorded word for word.*

**Did you hit the goal?** No I totally missed the goal. this sprint got sidelined so i culd focus on other projects

**What did the report show you?** N/A this is sprint one

**If the plan changed, why?** (skipped: the plan did not change)

**Actual difficulty:** actual difficulty of what I actually did was probably like a 2. i think the difficulty for the plan was accurate but i didn't get to the hard parts

**What will you change next sprint?** I want to push the ball forward for this project almost all if not all of the days of the sprint
