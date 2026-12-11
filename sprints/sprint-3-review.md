# Sprint 3 Review

**Planned:** 2026-11-26 to 2026-12-10 (2 weeks). Same sprint as MSB 341 Sprint 6. **Reviewed:**
2026-12-10, the plan's end date. The window starts when the plan was first committed (2026-11-27
14:35) and ends now.
**Sessions reviewed:** 11 across 1 project (Claude Code 11, Codex 0; 68 sessions excluded at your
request)
**Not visible to this review:** Figma Make (the prototype build, its published site and its AI
credits) and Loom (the second peer test's recording).

## Against your plan

**Goal was:** Make a wireframe version of the app to work on UI/UX design, user flows, building for
mobile, and building something a broader audience can test. The plan has no Changes lines.

| Done looks like | Status | Evidence |
|---|---|---|
| A clickable Figma prototype with wireframes for onboarding, finding a restaurant, logging and rating it, and viewing the guidebook | met | Figma file `ErSgLV2wOBzkWg3BxV3HuG`: 16 screens, 4 tabs, wired, 4 starting points (`design/mockups/sprint-3/flow-map.md`, run log Runs 2 and 3). Then rebuilt in Figma Make with the stove-knob dial; its published site is the version tested, tag `sprint3-peer-test`. |
| The prototype submitted for peer testing in MSB 341, and recorded feedback from your partnered peer | partly | Submitted (the Make published site). The partner's feedback had not arrived by the end of the sprint. `design/usability-tests/001-msb341-peer-test.md` holds your guesses and empty findings. A second peer tested the Vercel deploy on 12-10. That test was recorded on Loom and written up in `design/usability-tests/002-second-peer-test.md`. |
| A revision round on the prototype based on that feedback | partly | A revision round shipped on 12-10 (`design/mockups/sprint-3/revision-1.md`, R0 to R5, tags `prototype-deploy-2` to `-7`). It was based on test 002, not on the partnered peer's feedback, which is still pending. R1 to R3 came from test 002. R4, R5 and the padding and tile-spacing fixes came from your own requests while testing the prototype. |

## App progress

There is still no app under `product/`. This sprint produced a throwaway prototype in
`prototypes/sprint-3-make/` (`decisions/004`), a React app exported from Figma Make. Since the
sprint started, you can:

- **Open it at a URL:** it's live at https://food-critic-prototype.vercel.app, deployed seven times
  on 12-10.
- **Use it in two modes:** Demo (seed data, fixed clock) and Real (device clock and location,
  saved on the device, backup, photos, dish search, Home Screen install, street map, save from a
  link).
- **Search for real restaurants as you type, nearest first,** from every place search, and add
  them.

You used Real mode on your phone on 12-10 and reported a search error, which was fixed the same
night. No usage session was logged in `discovery/usage-notes/`, and nothing shows the prototype
being used to log visits to restaurants you ate at.

## When you worked

You worked on 5 of the sprint's 15 days: 11-27, 11-30, 12-01, 12-07 and 12-10. All 93 commits
fell on four of them: 9 on 11-27, 25 on 11-30, 25 on 12-01 and 34 on 12-10. From 12-02 to 12-09
there was one prompt (12-07, about the codebase's size) and no commits.

## Where you got stuck

- **Figma prototype logic that silently broke (11-30).** Figma keeps only if/else in a
  prototype conditional. Third branches written in rounds 1 to 3 lost their conditions without
  an error. That broke typing on Find and Log, several Done buttons and list counts, all of which
  had been reported as working. Screenshots couldn't catch it. It ended with an agent rewriting
  each one as single "if" checks and reading them back.
- **Figma Make ran out of AI credits (12-01, late evening).** You asked whether to switch tools or
  use Make's code editor. The agent recommended moving the code into the repo, and you said go
  ahead without giving a reason, so that was the agent's call (`decisions/004`). The Real mode
  work then continued as code the same night.
- **Search, on 12-10 into the night:**
  - **Results had no search box:** a bug dating from the peer-tested build meant typing on Find's
    home kept only the first letter. It surfaced while checking R4.
  - **Photon went down:** after R5 shipped, Photon refused every connection, so every new-name
    search showed "can't reach the map". It ended with a Nominatim fallback (`prototype-deploy-5`).
  - **Layout:** card padding (`prototype-deploy-6`) and overlapping tiles (`prototype-deploy-7`)
    took two more rounds.

## What took the most time

The scan doesn't give session lengths, so this is by prompt count. You typed 73 prompts in the
window:

| Day | Prompts | Work |
|---|---|---|
| 11-30 | 33 | Closing the wireframe gaps, the move to Figma Make, the UI redesign directions |
| 12-10 | 16 | Deploy, test write-ups, revision 1 and the search fixes |
| 12-01 | 15 | Stove knob, Make prompts, the move to code and Real mode |
| 11-27 | 8 | Sprint setup, Figma connector, flow map and the first wireframes |
| 12-07 | 1 | |

By tool calls, browser automation was the largest category: 474 Claude in Chrome calls, mostly
screen checks, against 369 Bash calls.

## Agent team

| | |
|---|---|
| Runs logged | 7: Run 2 (flow map, 11-27), Run 3 (wireframe gaps, 11-30), stove knob into Figma (12-01), Real mode kit (12-01), revision 1 R0 to R3, R4 and R5 (all 12-10) |
| Agents launched (scan) | ui-designer 5, app-builder 4, web-fetch 1, general-purpose 1 |
| Parallel | Run 3 rounds 2 and 3: two ui-designer agents on one Figma file at once, kept apart by section. Every other run was one agent. |
| Wall-clock | Run 2: 5, 7½, 3¼ and 52 min waves (the 52 includes the laptop asleep). Run 3: 8 waves from 11:52 to 14:49. App-builder runs, from commit times: RM kit 30 min, R0 to R3 6 min, R4 2 min, R5 about 10 min. No solo estimates were logged. |
| Stalls | Run 2 wave 4: lid closed, two Figma calls timed out after 582 s and 1101 s (one write had landed anyway). No usage-limit stalls logged. |
| Guard blocks | 0 (no hook blocked) |
| Merge conflicts | 0 (no worktrees; every app-builder run was alone on `main`) |
| Redo rounds | Run 3: conditional rewrite (round 4), map chips clipped (7b), Parts frame overlap (1b). RM kit: cockpit fixed tile key, marker taps, faded buttons. R1 to R3: "1 places". R4: Results search box, map row placement. R5: map view row cap, Photon fallback. |

## Builder tools you used

| Tool | What it is | What you used this sprint |
|---|---|---|
| Skills, project and playbook | Instruction packs Claude loads for a task | ui-taste (4), claude-in-chrome (2), figma-create-new-file (1), figma-use (1) |
| Skills, sprint and learning | This repo's sprint and learning skills | plan-sprint (1), review-sprint (1) |
| Plugins | Add-ons that bring skills, agents or tools | figma (2) |
| Slash commands | Commands you typed | clear (2), review-sprint (1), mcp (1), login (1), config (1), list-agents (1) |
| Hooks | Scripts that run around tool calls | PreToolUse:Bash ran 3 times; none blocked |
| Subagents | Agents started from the main session | Named: ui-designer (5), app-builder (4), web-fetch (1). Built-in: general-purpose (1). Messages to subagents: 18. |
| Plan mode | Claude plans before acting | not used |
| Permission mode | How much Claude does without asking | bypassPermissions (107 turns), auto (1) |
| Permission prompts and denials | Calls you approved, declined, or a check blocked | approved 15, declined 1, blocked by a built-in safety check 5 |
| Where sessions ran | The surface each session ran in | terminal or IDE, interactive (11) |
| Worktrees | Separate checkouts for parallel agents | not used |
| Memory and instructions | Files loaded into each session, and edits to them | CLAUDE.md (12 loads) and MEMORY.md (12 loads). Edited: CLAUDE.md 5 times, memory `redesign-taste-signals.md` once. |
| Reaching outside the repo | Service CLIs, MCP servers, direct API calls | MCP: claude-in-chrome (474), Figma (42). CLI: vercel (12). Direct calls: curl (21). |

Plan mode and worktrees were not used.

Scan version: 2026-10-26-ofc.

## Learning sessions

None logged this sprint.

## Learning goal

**Design craft.** Most of the prompts were about screens, flows, layout, the rating dial and visual
fixes (wireframes, the redesign directions, the stove knob, padding and tile spacing). That matches
the plan's learning goal.

---

## Your retro

*Your own answers, recorded word for word.*

**Did you hit the goal?** Yes. I built a working clickable prototype of the app as a live vercel deploy. I had to pivot at the end to get peer feedback from a different student, but the feedback was from another student in the class who evaluated my app using the same criteria so the same conditions were met. I then iterated based on that feedback and improved my app based on his suggestions.

**What got in the way, or what helped?** The main thing that slowed my work down was waiting on the feedback to come in from my original peer tester. I never got the loom link back from them, so I spent a couple of days waiting before finally changing my plan to get feedback a different way.

**If the plan changed, why?** Changes are logged in the /lancemk_msb341 repo, not here

**Actual difficulty:** I think the actual difficulty was a 3. My hang ups were due to other people not following through, not due to getting stuck on technical challenges beyond what I expected. The sprint took quite a bit of work and design thinking to finish, but it was doable in the end.

**What will you change next sprint?** Next sprint I want to improve the user onboarding flow of my app so that it makes more sense for someone trying it out for the first time.
