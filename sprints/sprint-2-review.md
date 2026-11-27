# Sprint 2 Review

**Planned:** 2026-11-14 to 2026-12-04 (3 weeks). **Reviewed:** 2026-11-27, 7 days before the
planned end. Closed early because the next sprint (this repo's Sprint 3) is the same sprint as
MSB 341 Sprint 6 (`lancemk_msb341/sprints/sprint-6-plan.md`).
**Sessions reviewed:** 2 across 1 project (Claude Code 2, Codex 0; sessions in other folders were
excluded at your request). One of the 2 is this review session, from 2026-11-27.
**Not visible to this review:** using Beli on your phone, and time spent trying restaurants.

## Against your plan

**Goal was:** Finish the groundwork carried over from Sprint 1: the Beli side-by-side, the
feature list and the stack decision. Mockups move to Sprint 3, and may start this sprint if I work
faster than I expect. The plan did not change during the sprint.

| Done looks like | Status | Evidence |
|---|---|---|
| Beli write-up done (write-up section of `discovery/usage-notes/beli-2026-10-26.md` filled in from a real run) | partly | Task 0 (import, capture time, list post, missing place) recorded in `8a275ac` and `72e4783` (2026-11-14). Task sets 1 to 4 and the whole write-up section are still blank. |
| Feature list in `specs/` | not met | `specs/` holds only the two templates. |
| `decisions/002` (stack decision) written | not met | `decisions/` holds only the template and `001`. |
| A commit on at least 16 of the 21 days | not met | 3 commits, all on 2026-11-14 (1 day). |
| Stretch: mockups of at least 1 flow started in `design/mockups/` | not met | `design/mockups/` holds only `.gitkeep`. |

## What is unfinished, and where it goes

This repo's Sprint 3 is MSB 341 Sprint 6, and its goal is word for word the same. When the
Sprint 3 review is written, both repos' records describe the same work.

These Sprint 2 items are **not** part of Sprint 3's plan. They wait until after it:

- The Beli side-by-side: task sets 1 to 4 and the write-up.
- The feature list in `specs/`.
- `decisions/002`, the stack decision.

## App progress

There is no app code yet. Nothing is under `product/`. The only new data is the Task 0 notes in
the Beli usage file.

## When you worked

Two days out of the 14 that passed: 2026-11-14 (about 25 minutes in the evening, the Sprint 1
review, the Sprint 2 plan and the Beli Task 0 notes) and 2026-11-27 (this session). No sessions
or commits in this repo from 2026-11-15 to 2026-11-26.

## Where you got stuck

No runs of prompts circled one problem. The Beli Task 0 notes took two prompts: one for the
first pass and one for follow-ups (KeLoKe found by its real name, Uncle Boggy's missing, a fair
re-time of Instagram's save at about 2 seconds).

## What took the most time

The 2026-11-14 session (18 prompts), split between the Sprint 1 review and retro, the Sprint 2
plan, and the Beli Task 0 notes. The 2026-11-27 session is this one.

## Agent team

No parallel runs this sprint. `parallel-runs.md` has no entries in the window.

| Item | This sprint |
|---|---|
| Runs | 0 |
| Agents launched | user-researcher 1, general-purpose 1 (Figma MCP research, 2026-11-27) |
| Guard blocks | 0 |
| Merge conflicts, redo rounds | 0 |

## Builder tools you used

| Tool | What it is | What you used this sprint |
|---|---|---|
| Skills, project and playbook | Repo and playbook skills (`/side-by-side`, `/decision`, ...) | not used |
| Skills, sprint and learning | `/plan-sprint`, `/review-sprint`, `/learn` | plan-sprint 1, review-sprint 1 |
| Plugins | Skills or agents installed from a plugin | not used |
| Slash commands | Commands typed at the prompt | review-sprint 1, login 1 |
| Hooks | Scripts that run around tool calls | PreToolUse:Bash ran 2; none blocked |
| Subagents | Named personas and built-in agents | user-researcher 1; general-purpose 1 |
| Plan mode | Plan-before-act mode | not used |
| Permission mode | How tool calls are approved | bypassPermissions (21 turns) |
| Permission prompts and denials | Prompts you answered, calls denied | 2 approved; 0 denied |
| Where sessions ran | Surface | terminal or IDE, interactive (2) |
| Worktrees | Isolated git checkouts for agents | not used |
| Memory and instructions | Files loaded and edited | CLAUDE.md and MEMORY.md loaded 2 times each; CLAUDE.md edited 3 times |
| Reaching outside the repo | Service CLIs, MCP servers, direct API calls | none |

Not used: project and playbook skills, plugins, plan mode, worktrees, MCP servers, service CLIs.

Scan version: 2026-10-26-ofc.

## Learning sessions

None logged this sprint.

## Learning goal

**Building an app end to end.** The only work was groundwork toward the app (Beli Task 0 and
sprint planning), which matches the plan's learning goal.

---

## Your retro

*Your own answers, recorded word for word.*

**Did you hit the goal?** partly. the goal got superseded by sprint 6 at the end, which is why it didn't get wrapped, but the rest of the work was also behind schedule trhoughout the sprint anyways.

**What got in the way, or what helped?** The main thing was other work from school and my jobs took precedence. This has still been a side project for me so I haven't had much time to dedicate to it

**If the plan changed, why?** The plan changed because I want to focus on this project in more detail for my MSB 341 class. This will give me dedicated time to spend on this project and incentive to actually get work done

**Actual difficulty:** 2, mostly because I didn't actually engage in most of the work. the work i did do was pretty straightforward.

**What will you change next sprint?** I am going to shift my focus to wireframing designs and getting preliminary concept feedback from someone in my class. This will help get me going on actually building rather than ruminating on an idea without much real forward progress.
