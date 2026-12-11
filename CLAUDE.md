# CLAUDE.md

Loaded at the start of every Claude Code session in this repo. Keep it current. It should let a
brand new session act like a colleague who already knows what you're working on and why.

## What I am working on

- **My role:** Solo builder: discovery, specs, building, design, testing. The main goal is
  experience developing an app, end to end, with an agent team (`decisions/001`).
- **What it is:** Operation Food Critic (working name): an app to rate and review restaurants
  and the dishes I've tried, and to save lists of restaurants to try, all in one place.
- **Who it is for:** Me first. I'm user #1, and the problem is one I have. Competitors exist
  (Beli is the closest, "Letterboxd for restaurants"). This is a learning project, so they're a
  source of ideas to copy or skip, not a reason not to build.
- **Why I'd use it:** today my places to try are spread across Notes, Notion, Instagram saves and
  Pinterest boards. It's hard to remember where a place is or find what I'm in the mood for in
  the moment. I also forget the details of the local spots I've tried. I want one place to pool
  those lists and note the details I want to remember.

## Learning goals

What I want experience in from this project. Each sprint names one, and each review says which
one the work actually advanced (no quota). Confirmed 2026-10-26.

1. **Building an app end to end:** from an empty repo to something I use every week.
2. **Design craft:** a beautiful, playful interface with motion and feel, Not Boring-style.
3. **Data and backend:** modeling places, visits, dishes and lists; storage, sync and import.
4. **Agentic workflow:** running the agent team in parallel and getting faster with it.
5. **Shipping:** deploys, testing on real devices, and keeping it working as it grows.

## Current state

- **This sprint's goal:** [between sprints: run `/plan-sprint`]
- **Progress so far:**
  - 2026-10-26: repo set up from the MSB 341 builder template plus the builder playbook
    (`/new-project`). Private repo `lmkirkpat/operation-food-critic` is `origin`; the course
    template is the `template` remote (fetch only, pushes disabled).
  - Agent team, hooks and Spec Kit set up (`decisions/001`, `.claude/README.md`). Identity probe
    passed on Claude Code 2.1.310; re-run it after each Claude Code update.
  - 2026-11-02: saved places pooled (`discovery/saved-places.md`, `.csv`): 106 places, 90 from
    Instagram, 18 from Notion, none in Notes or Pinterest. An AI pull took about 15 minutes, so
    a one-time import is cheap; ongoing capture of new Instagram saves is the open part.
  - 2026-11-14: Sprint 1 closed (groundwork: pool saves, stack decision, feature list, mockups).
    Not met: 1 of 4 done (places pooled); the sprint was sidelined for other projects
    (`sprints/sprint-1-review.md`).
  - 2026-11-27: Sprint 2 closed 7 days early (finish the groundwork: Beli write-up, feature
    list, `decisions/002`). Partly met: Beli Task 0 recorded; the rest waits until after Sprint 3,
    which is MSB 341 Sprint 6 (`sprints/sprint-2-review.md`).
  - 2026-11-27: Figma connector set up (`decisions/002`): official plugin signed in, Full seat,
    write tools on ui-designer, read-only ones on design-reviewer. Same day: Sprint 3 Figma file
    made (`ErSgLV2wOBzkWg3BxV3HuG`), and ui-designer as a subagent drew the flow map (16 screens,
    4 tabs, `design/mockups/sprint-3/flow-map.md`) and a clickable "Log a visit" path. Decided:
    one log screen, "+" goes straight to it, moods guessed by the app and editable. All 16
    screens wireframed and wired on the Wireframes page (4 starting points, incl. "Full app").
  - 2026-11-30 to 12-01: rebuilt the prototype in Figma Make from the prompt kit
    (`design/mockups/sprint-3/figma-make/`), incl. the stove-knob rating dial with magnetic
    stops. Make's published site (v38 + F6) is what the MSB 341 peer tested; the same code is
    git tag `sprint3-peer-test`. Make AI credits ran out, so the code moved into
    `prototypes/sprint-3-make/` (`decisions/004`), and the Real mode kit (RM0 to RM8b: real
    clock and location, backup, photos, dish search, Home Screen install, street map, save
    from a link) was built there as code. Real mode was never published; Demo is unchanged
    (house rule 14 in the prototype README).
  - 2026-12-10: peer feedback still pending. Test write-up started with my guesses written
    before the feedback (`design/usability-tests/001-msb341-peer-test.md`). Sprint 3 closes
    today for the class, so the revision round moves to the next sprint.
  - 2026-12-10: Sprint 3 closed (clickable prototype, peer test, revision round). The prototype
    was met. Peer test and revision were partly met: the partner's feedback never came, so a
    second classmate tested the Vercel deploy and revision 1 (R0 to R5) shipped from that
    (`sprints/sprint-3-review.md`).
- **Next steps:**
  1. Close Sprint 3 today with `/review-sprint`: prototype done, peer test submitted (feedback
     pending), revision round not started.
  2. When the feedback arrives, fill in `design/usability-tests/001-msb341-peer-test.md`
     (feedback link, what they did, how my guesses did).
  3. The revision round on the prototype from that feedback, as the next sprint's first goal.
  4. Then (carried from Sprint 2): Beli side-by-side task sets 1 to 4 and write-up, the
     feature list in `specs/`, then the stack spike and decision (`decisions/003`), including a
     closer look at search providers (the prototype uses Photon for search-as-you-type; it works
     for now, R5). Then fill in "Tools and conventions", app-builder's and qa-auditor's "In this
     repo" sections, and `ownership.json` › `addOnly`.
- **Where to see it:** the Sprint 3 prototype runs locally from `prototypes/sprint-3-make/`
  (see its README); Demo | Real modes. The peer-tested version is Make's published site and
  tag `sprint3-peer-test`. A throwaway prototype, not the app (`decisions/004`).
- **Biggest open risk:** that saving a new place from Instagram, where most of my saves
  happen, is slower than tapping Instagram's own save, so I keep saving there instead. The
  one-time backlog import looks cheap (`discovery/saved-places.md`); quick ongoing capture is
  the hard part, not rating. On iPhone that may need a native app (share sheet,
  `discovery/import-sources.md`).

## How this repo works

- Non-code work is committed as files, same as code. Interviews, experiments, pricing models, and
  usability findings all live here.
- Specs go in `specs/` and are written before the work. When asked to build or produce something
  non-trivial, check for its spec first. If there is none, draft one and confirm it before
  starting. Each spec gets a numbered folder (`specs/NNN-name/spec.md`).
  - **Build work** uses GitHub Spec Kit: `/speckit-specify` → `/speckit-plan` → `/speckit-tasks`
    → `/speckit-analyze` → `/speckit-implement`. Project rules are in
    `.specify/memory/constitution.md`. Always pass `--number` to `/speckit-specify`.
  - **Non-code specs** (tests, spikes, campaigns) copy `specs/000-spec-template.md` or
    `specs/000-spike-template.md` instead.
- Meaningful choices get a numbered record in `decisions/` (use `/decision`), written when the
  choice is made, including what was rejected and why.
- Sprints give me a short-term goal; this isn't a class, so nothing is graded or submitted. Each
  sprint is 1 to 3 weeks, set in its plan. `/plan-sprint` writes `sprints/sprint-N-plan.md` on day
  one (committed the same day); `/review-sprint` writes the review and my retro at the end.
  Close a sprint before planning the next. (Named `plan-sprint`/`review-sprint` so the MSB 341
  course's user-level `sprint-plan`/`sprint-review` don't shadow them.)
- Never put real names, emails, or phone numbers in this repo. Anonymize. Restaurant names are
  fine.
- Test runs that need "no data" point the app's data env var at a temp folder or local
  database. Never move or wipe my real restaurant data.

## Agent team

- Seven personas in `.claude/agents/`, each owning its own files (`.claude/hooks/ownership.json`).
  Checkers (reviewer, design-reviewer, qa-auditor) never edit what they check. The main session
  is the cockpit: it sends work out, hands out every number (spec, decision, migration), merges
  with `/merge-worktree`, and pushes only when I ask.
- How to run a parallel job, and the lessons from MSB 341: `.claude/README.md`. In short: push
  before cutting worktrees, start with one Opus agent and stagger, specs before mockups before
  builds, one shared-code owner per wave, worktree agents commit as they go, and times come from
  the clock, never from what agents report.
- Hooks: `node --test .claude/hooks/test/*.test.mjs`. Log every run in
  `discovery/usage-notes/parallel-runs.md` while it happens.

## Tools and conventions

- **Stack or tools:** [TBD: from the stack decision. App code goes under `product/`.]
- **How work ships:** [TBD. Vercel actions ask first (`.claude/settings.json`).]
- **Testing and style:** [TBD with the stack.] AI features, if any, get an eval set in
  `product/evals/` (use `/eval-set`). Headless and eval runs pin settings
  (`--settings '{"outputStyle":"default"}'`).
- **Edge cases where concepts overlap:** each feature spec lists where the app's concepts overlap
  (one place on several lists, a dish at a place that closed, a visit with no rating, the same
  place saved twice from two sources) and tests what each check sees (use `/overlap-audit`).

## Working discipline (definition of done)

Before calling work ready:

- **Green checks.** Type check and the unit tests pass (commands set with the stack).
- **Regression pass on shared code.** If the change touches code many features depend on (data
  access, a widely used component, a migration), map the callers and add a test for the
  user-facing outcome. A leaf change can skip this.
- **Review the diff.** A quick self-review (`/code-review`), not just "it runs."
- **Build, don't just type check**, when the change could break only when bundled.
- **Verify proportional to risk.** Check behavior and layout changes on a screen; a copy tweak
  needs only the checks.
- **Format only the files you touched.** Never a whole-repo format.
- **Commit clean.** One concern per commit, explicit paths staged. Pushing is my call.

"Done" means verified, not "the code is written." `qa-auditor` runs the tool checks.

## Working with me

- Ask before large refactors or before adding a dependency.
- When I am wrong about something technical, say so directly and explain why.
- Show me the plan before executing anything that touches more than a couple of files.

## Voice

Copy people read sounds like: playful, confident, and a little cheeky, in the spirit of Not
Boring Software's apps, but never in the way of the task. Example line: "Saved. Future you says
thanks." [Draft: confirm or replace.]

## Playbook

Lessons and skills from earlier builds: `~/Documents/Projects/builder-playbook`. Run
`/capture-lessons` at the end of each sprint.
