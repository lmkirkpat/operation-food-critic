---
name: plan-sprint
description: Start a sprint on this personal project by setting a short-term goal, its length (1 to 3 weeks), and the learning goal it serves, or change the current sprint's plan. Interviews the builder, pushes back on vague, unmeasurable or mis-sized goals, and writes sprints/sprint-N-plan.md; mid-sprint, asks what changed and why, updates the plan with a dated Changes note, and commits it. Use at the start of every sprint, or when the user says "start my sprint", "plan my sprint", "change my plan", "update my sprint plan", or "/plan-sprint".
---

# Sprint Plan

Write the plan file that opens a sprint. This is a personal project, not a class: nothing is
graded or submitted. The sprint is here to give the builder a short-term goal worth finishing,
and the review afterward tells them what actually happened. The commit is the record of when
the plan was made.

## Steps

### 1. New plan, or a change to the current one?

Find the highest `sprints/sprint-N-plan.md`. If there is none, this is Sprint 1; go to step 2.

- **`sprints/sprint-N-review.md` exists** (that sprint is closed): this is a new plan for Sprint
  N+1. Go to step 2.
- **Sprint N has a plan but no review yet:** ask once, "You have a Sprint N plan from <date of its
  first commit>, ending <its end date>. Do you want to change it, or close it with
  `/review-sprint` first?" If they are changing it, go to **Changing a plan** below. Don't start
  Sprint N+1 over an open sprint; the review is what makes the next plan better.

### 2. Read the context

- `CLAUDE.md`: what the app is, current state, next steps, the biggest open risk, and
  **Learning goals**.
- The previous sprint's retro, at the bottom of `sprints/sprint-<N-1>-review.md`. Pay attention to
  **What will you change next sprint?**
- The previous reviews' **Learning goal** lines. Count them, and tell the builder which of their
  learning goals no sprint has advanced yet. Information only: there is no quota.

If CLAUDE.md has no learning goals, or they are still marked draft, ask the builder to confirm or
write them before the goal question, and update CLAUDE.md with their words in the same change.

### 3. Interview

Ask about the goal first, in the builder's own terms. Then work through the rest. Ask one thing
at a time; don't present a form. Ask again only when an answer is too vague to write down. Save
judgments about size and fit for step 4.

- **Goal.** What will be true at the end of this sprint that isn't true now?
- **Length.** One, two or three weeks? Write down the end date.
- **Why this.** Why is this the right next thing for the app, or for what they want to learn?
- **Learning goal.** Which of the CLAUDE.md learning goals does it serve? One main one.
- **Done looks like.** How will they know the goal was met? Specific enough that someone else
  could check, including what will exist at the end (see "What output means").
- **Predicted difficulty.** 1 to 5 on the scale below.

### 4. Review the whole plan before you write

Once all the answers are in, read them together and ask: is this a reasonable sprint of this
length, for a solo builder working with an agent team on a side project? Check every item below,
not just the first one that fails.

- **Vague goal.** "Work on the app" or "make it look better" is not a goal. Ask what
  specifically will be different.
- **Unmeasurable.** If "done looks like" can't be checked by another person, ask what they'd check.
  "Beautiful" counts only as something checkable: an approved mockup, a design review passed, a
  named animation working on a device.
- **The output is undefined.** If "done looks like" doesn't say what will exist at the end and how
  to see it, ask.
- **Done doesn't match the goal.** If meeting "done looks like" wouldn't mean the goal was met,
  point out the gap.
- **Too small.** If it reads like a day or less of work with Claude Code and the agent team, say
  so and ask what else belongs in the sprint.
- **Too large.** If it reads like months, say so and ask what this sprint's slice is.
- **Never touches the app.** If several sprints in a row produced no change to something the
  builder can use, say so once. Research and setup sprints are fine; a run of them is worth
  noticing on a project whose point is building.
- **Ignores the last retro.** If the previous retro said something would change and this plan
  ignores it, point that out.

Raise every problem you found in one message, briefly, each one once. Then accept their answers,
revised or not. You aren't negotiating, and the plan is theirs. If nothing fails, say so in one
line and go straight to writing the file.

Don't push back on difficulty. It's self-reported, and the gap between predicted and actual is
the useful part.

### 5. Write the file

Write `sprints/sprint-N-plan.md` exactly in this shape, filled in with their answers:

```markdown
# Sprint N Plan

**Dates:** <start> to <end> (<N> weeks)

**Goal:** ...

**Why this:** ...

**Learning goal:** ...

**Done looks like:** ...

**Predicted difficulty:** N
```

The retro doesn't go here. `/review-sprint` puts it at the bottom of the review file.

Also update CLAUDE.md's **This sprint's goal** line to link the plan, with the goal and end date
in a few words.

### 6. Commit

Show the plan and the CLAUDE.md line, then commit both and push:

```bash
git add sprints/sprint-N-plan.md CLAUDE.md && git commit -m "Sprint N plan" && git push
```

The push asks for approval (`.claude/settings.json`). Pushing matters here beyond backup: agent
worktrees are cut from `origin/main`, so a plan that isn't pushed is invisible to them.

## Changing a plan

Plans change once the builder learns something, and that costs nothing. Your job is to record the
change in their words and keep the plan coherent.

1. Show the current plan. Ask: "What's changing, and why?"
2. Work out which fields the change touches: Dates, Goal, Why this, Learning goal, Done looks
   like, or Predicted difficulty. Ask about any that are now unclear, one question at a time.
3. Apply step 4's checks to the changed fields only, sized for the time left. Raise problems
   once, then accept their answer.
4. Rewrite only the changed fields, in their words. Add a line to `**Changes:**` (create it below
   Predicted difficulty if it's missing), starting with today's date, for example: "Nov 4:
   pushed the end date a week and dropped the map view, because the import took longer." Earlier
   change lines stay; never edit or remove them.
5. Show the full updated plan and ask, "Save it?"
6. On yes, commit and push (update CLAUDE.md's sprint line too if the goal or end date changed):

   ```bash
   git add sprints/ CLAUDE.md && git commit -m "Sprint N plan: <short description of the change>" && git push
   ```

Never change a field they didn't ask to change. Never write the reason for them: if they can't
say why, ask once, then record what they said.

## What output means

Output is whatever the sprint produced. It counts when it's real and finished for this sprint. It
doesn't have to be public or launched.

| If the sprint is | Output means |
|---|---|
| An app feature | It works on main, on a device or in the browser, and you used it on your own restaurants |
| Design work | The mockups or the built screens exist, and passed a design review |
| A spike or architecture decision | The capability table is filled in and the decision record is written |
| Research or discovery | The findings are written up in `discovery/`, with what they concluded |
| Agent workflow | The persona, hook or skill runs, and a parallel run is logged in `parallel-runs.md` |
| Data import | Your real saved places from a source are in the app, with a count |

## The difficulty scale

| | |
|---|---|
| 1 | I already know how to do this |
| 2 | I know most of it, with a few small gaps to fill |
| 3 | I will have to learn something new, but the path is clear |
| 4 | I will have to learn a lot, and the path is not clear |
| 5 | I do not know whether this is possible |

## Rules

- Write the file only after the interview. Don't draft a plan and ask them to approve it.
- Their words, not yours. Tighten wording; don't replace their thinking with your own.
- Never fill in a field they didn't answer.
