# Operation Food Critic Constitution

## Core Principles

### I. Spec Before Build

Anything non-trivial MUST have a spec in `specs/` before work starts. If no spec exists, one is
drafted and confirmed with the builder first. Build work uses Spec Kit
(`specs/NNN-name/spec.md`, `plan.md`, `tasks.md`). Non-code specs (tests, campaigns, pricing) use
the lighter `specs/000-spec-template.md`, saved as `specs/NNN-name/spec.md`, so numbering stays in
one sequence.

**Rationale:** the spec is where scope and "out of scope" get decided. Writing it after the work
turns it into documentation instead of a decision.

### II. Decisions Are Recorded

Meaningful choices MUST get a numbered record in `decisions/`, written when the choice is made,
covering the options rejected and what would change our mind. Plans MUST respect active
decisions. Architecture rules are added here as the stack decision makes them.

A plan that conflicts with an active decision MUST either change or propose a new decision that
supersedes it.

**Rationale:** a solo builder has no teammate to remember why a path was rejected.

### III. AI Behavior Is Evaluated

Every AI feature MUST have an eval set in `product/evals/`. Evals MUST test the behavior that is
the product's claimed difference, not only whether answers are correct. Rules that can be enforced
in a tool MUST be.

**Rationale:** correctness alone puts the product level with the free alternative.

### IV. Privacy by Default

Real names, emails, and phone numbers MUST NOT be committed to this repo. Interview notes,
usability findings, eval transcripts, and user data MUST be anonymized. Test runs use a temp data
folder (an env var), never the real one.

**Rationale:** the repo holds research about real people and may be shared.

### V. Craft Is a Requirement

The interface MUST be beautiful and playful (CLAUDE.md "Voice"), and that MUST be specified as
something checkable: an approved mockup, named motion and tokens, and a design-review pass.
Delight MUST NOT slow the two core jobs: finding a saved place and capturing a visit. Every
motion respects reduced-motion settings.

**Rationale:** the look is a learning goal of this project, and "make it nice later" never
happens.

### VI. Simplicity and Checkpoints

- Ask before large refactors or before adding a dependency.
- Show the plan before executing anything that touches more than a couple of files.
- Commit only when asked. Never push without being asked.
- Prefer the smallest thing that tests the current risk over building ahead.

**Rationale:** the biggest open risk is whether the product is worth using at all, so effort goes
to reaching that test, and the builder stays in control of the repo.

## Work in the Repo

- Non-code work (interviews, experiments, pricing models, usability findings) is committed as
  files, the same as code.
- Sprint plans and reviews live in `sprints/`. The plan is committed on day one of the sprint.
- `CLAUDE.md` holds current state and working context. It is kept current as work progresses.
- Every feature spec lists the edge cases where its concepts overlap (a dish at a closed
  restaurant, a place on several lists, a visit with no rating) and tests each one.
- Parallel agent work follows `.claude/README.md` and `decisions/001`.

## Spec Workflow

- Build work: `/speckit-specify` → optional `/speckit-clarify` → `/speckit-plan` →
  `/speckit-tasks` → `/speckit-analyze` (until clean) → `/speckit-implement`.
- Non-code work: copy `specs/000-spec-template.md` into the next numbered folder.
- Each plan's constitution check MUST confirm Principles I–VI, and list any active decision the
  plan depends on.

## Governance

This constitution sets the rules. `CLAUDE.md` is the day-to-day guidance file. If the two
conflict, both are updated in the same change so they agree again. Amendments are made by editing
this file, bumping the version (MAJOR: a principle removed or redefined; MINOR: a principle or
section added or materially expanded; PATCH: wording), and updating the dates below.

**Version**: 1.0.0 | **Ratified**: 2026-10-26 | **Last Amended**: 2026-10-26
