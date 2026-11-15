---
name: review-sprint
description: Close a sprint on this personal project by reviewing what actually happened. Finds the Claude Code and Codex sessions and commits from the sprint's dates, asks which projects belonged to it, and writes sprints/sprint-N-review.md covering the plan check, app progress, when the work happened, where it got stuck, the agent team's runs, the builder tools used, and which learning goal it advanced; then asks five retro questions and saves the answers word for word. Use at the end of every sprint, or when the user says "review my sprint", "close out my sprint", or "/review-sprint".
---

# Sprint Review

Read what actually happened over the sprint and write it up. This is a personal project, so the
report is only for the builder. It's usually more accurate about where the time went than
memory is, and the next plan is built on it.

Run `scripts/sprint_scan.py` in this skill's directory to do the reading. It never sends
anything anywhere. `python3 -I <skill-dir>/scripts/sprint_scan.py --version` prints the version,
which the report records.

## Steps

### 1. Establish the sprint and its window

Find the highest `sprints/sprint-N-plan.md`. That's this sprint. Read it: dates, goal, why,
learning goal, done looks like, predicted difficulty, and any **Changes** lines.

The window starts at the plan file's first commit and ends now:

```bash
git log --diff-filter=A --format=%aI -- sprints/sprint-N-plan.md | tail -1
```

If the plan was never committed, use the plan's start date and say so in one line. If today is
well before or after the plan's end date, say that too: the review can run early or late.

### 2. Find candidate sessions

```bash
python3 -I <skill-dir>/scripts/sprint_scan.py --since <ISO date> --list
```

This lists every project directory with Claude Code or Codex session activity in the window: the
working directory, the session count by tool, and first and last activity. It reads filenames and
timestamps only, not session content.

### 3. Ask which projects belonged to this sprint, and what else was used

Show the list. Pre-select any whose path is at or under this repo (agent worktrees live under
`.claude/worktrees/`), and any whose name relates to the goal. Leave the rest unselected, and
leave headless runs in temp folders unselected unless the builder says they were this project's
(the identity probe and evals run there).

Ask once: which of these were this sprint's work? In the same message, ask what else they used
that the scan can't see (Claude in a browser or the desktop app, design tools, another computer,
time spent using the app on real restaurants).

**Read nothing until they answer.** If they exclude a directory, don't ask why and don't name it
in the report. Record only the count of excluded sessions.

### 4. Read the confirmed sessions, the repo and the run log

```bash
python3 -I <skill-dir>/scripts/sprint_scan.py --since <ISO date> --projects <path> [<path> ...] --analyze
python3 -I <skill-dir>/scripts/sprint_scan.py --since <ISO date> --learning .
```

The first gives per-day activity, session count and duration, the builder's own prompts, tool
usage counts, and **Builder tools used** (skills, slash commands, hooks, subagents, MCP servers,
service CLIs, direct API calls, plugins, plan mode, permission modes, prompts and denials, where
sessions ran, worktrees, memory and instruction files). Counts and names only. Ignore its "Users
this sprint" section: on this project the builder is the user, and app use is covered in step 5.
The second lists `/learn` sessions logged in `learning/`.

Also read:

- **The git log for the window** on `main` and any unmerged branches: count, days, messages.
- **`discovery/usage-notes/parallel-runs.md`**: every run dated in the window.
- **`discovery/usage-notes/`**: any usage sessions in the window (the builder using the app).
- **`decisions/`** and **`specs/`**: records added or changed in the window, and spec statuses.

### 5. Work out what happened

- **Against the plan.** Does the work meet "done looks like"? Check each part of it, and say
  plainly which parts are met, partly met, or not met, with the evidence (a commit, a file, a
  usage note). If the plan changed, check against the changed version and name the change.
- **App progress.** What changed in the app the builder can actually use: features merged to
  `main`, running on a device or at a URL. Then whether they used it on their own restaurants
  this sprint (usage notes, real data imported, their own prompts saying so). If the app didn't
  change, say so as a fact; a research or setup sprint is a fine answer.
- **When they worked.** Which days, out of the sprint's length, and whether it was spread or
  bunched, from commits and session times.
- **Where they got stuck.** Runs of prompts circling one problem: repeated retries, rephrasing,
  error text pasted back. Name the two or three biggest, and how each ended.
- **What took the most time.** By session duration and prompt volume, not by commit count.
- **Agent team.** From `parallel-runs.md`: runs, agents launched, wall-clock against the solo
  estimate, usage-limit stalls, guard blocks, merge conflicts, and redo rounds. From the scan:
  subagent counts by persona, and hooks that blocked. If no run was logged but subagents ran,
  say that the run log is missing. Use logged and committed times only, never what an agent said.
- **Learning goal.** Pick exactly one of the CLAUDE.md learning goals, from the work itself
  rather than from the plan. Say whether it matches the plan's learning goal. If it's genuinely
  split, name the one with the most time and say so.

### 6. Write the report

Write `sprints/sprint-N-review.md`:

```markdown
# Sprint N Review

**Planned:** <start> to <end> (<N> weeks). **Reviewed:** <today>
**Sessions reviewed:** N across M projects (Claude Code A, Codex B; X sessions excluded at your request)
**Not visible to this review:** <what they said they used outside these sessions, or "nothing reported">

## Against your plan

**Goal was:** <from the plan, the changed version if it changed>

| Done looks like | Status | Evidence |
|---|---|---|
| <each part> | met / partly / not met | <commit, file, note> |

## App progress

<what you can use now that you couldn't before, and whether you used it on real restaurants>

## When you worked

<days active out of the sprint's days, and the shape, in plain words>

## Where you got stuck

<the two or three real ones, and how each ended>

## What took the most time

<by session time and prompt volume>

## Agent team

<a short table: runs, agents launched (by persona), wall-clock vs solo estimate, stalls, guard
blocks, merge conflicts, redo rounds. "No parallel runs this sprint" if none>

## Builder tools you used

<a table from the scan's BUILDER TOOLS USED section, one row each: Skills (project and playbook;
sprint and learning), Plugins, Slash commands, Hooks (ran and blocked), Subagents (named personas
from `.claude/agents`, and built-in ones such as Explore), Plan mode, Permission mode (the scan's
raw names), Permission prompts and denials, Where sessions ran, Worktrees, Memory and
instructions (which files loaded, and whether any were edited), and Reaching outside the repo
(service CLIs, MCP servers, direct API calls). Columns: what it is (one plain line), what you used
this sprint (names and counts, or "not used"). Then one sentence listing what wasn't used, as a
plain fact. Never judge how many is enough. Codex sessions record tool names only; say so when
there were any. Last line: "Scan version: <version>.">

## Learning sessions

<count of /learn sessions in the window: date, section, minutes, what they asked about, and the
question they still had. "None logged this sprint" if none>

## Learning goal

**<goal>.** <one sentence on why, from the work, and whether it matches the plan's>
```

Write these sections now, and leave **Your retro** out of the file until step 7.

Facts, not encouragement. No praise, no coaching, no suggestions for next time. The builder
draws the conclusions in the retro.

### 7. Ask the retro questions

Show the report, then say: "Five quick questions for your retro. Answer in your own words; I'll
save them exactly as you write them." Ask one at a time and wait for each answer:

1. **Did you hit the goal?** Yes, partly, or no, and why.
2. **What got in the way, or what helped?** The main thing that slowed the project down or sped
   it up, from the report or from your own week.
3. **If the plan changed, why?** (Skip it if the plan didn't change.)
4. **Actual difficulty, 1 to 5,** and why it differed from the difficulty you predicted.
5. **What will you change next sprint?** One specific thing.

Rules for the answers:

- Record each answer **word for word**. Don't rephrase, fix grammar, expand, or summarize.
- Never suggest an answer, list options, or hint at what the report "really" shows. If they ask
  what to say, point them back to the report.
- If an answer is very short or vague, you may ask once for a specific: "Which part of the
  report?" Accept whatever they say next.
- If they decline a question, record "(no answer)".

Then append this to `sprints/sprint-N-review.md`:

```markdown
---

## Your retro

*Your own answers, recorded word for word.*

**Did you hit the goal?** <answer>

**What got in the way, or what helped?** <answer>

**If the plan changed, why?** <answer>

**Actual difficulty:** <answer>

**What will you change next sprint?** <answer>
```

### 8. Update CLAUDE.md, then commit

- In CLAUDE.md, add a dated **Progress so far** line for the sprint (goal, met or not, link to the
  review), and clear **This sprint's goal** to "[between sprints: run `/plan-sprint`]". Change
  nothing else there without asking.
- Suggest `/capture-lessons` if the sprint taught something that belongs in the playbook, and
  `decisions/001`'s signals if a parallel run tripped one. Suggest; don't run them.

Show the finished retro and the CLAUDE.md change, then commit and push:

```bash
git add sprints/ CLAUDE.md && git commit -m "Sprint N review and retro" && git push
```

If they want to change an answer later, they edit the file and commit again.

## Decisions

A decision counts as the builder's when the builder proposed it, or chose between options the
agent offered and said why. When the report describes a choice made during the sprint, say who
made it on that basis: an option the agent picked and the builder accepted without a reason is
the agent's choice, and the report says so plainly. Never pick for the builder, and never write a
decision record in their name without their own reason.

## Rules

- Write the report in plain, literal sentences. No metaphor or flourish where a literal phrase
  exists ("most commits came on Nov 3 and Nov 4", not "a front-loaded burst"). No em dashes.
- Never read a project the user didn't confirm.
- Never copy transcript text into the report. Summarize.
- Never name an excluded project. Report the count only.
- If no sessions are found, say so and write the report from git and the run log alone.
- Learning sessions are reported, never scored.
