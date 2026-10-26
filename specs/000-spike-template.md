# Spec NNN: [Dependency] spike test

**Status:** Draft | Done
**Date:** YYYY-MM-DD

## Problem

The product assumes it can [read / write / run] [what] through [dependency]. That's untested.
[Which decision depends on the answer.]

## What we're making

A local test of [dependency, version, license, link] against [the real file, account or app,
with version]. Results go in the table below.

For each item, record **Works**, **Partial**, or **No**, plus how it was done (a built-in call,
or custom code) and anything surprising.

| # | What to read or do | Why the product needs it | Result | How / notes |
|---|---|---|---|---|
| 1 | Status / connection | Know what the user is working on | | |
| 2 | | | | |
| … | Notice what the user just changed | Check the user's work | | |
| … | Write one change and undo it | The product's one write | | |

## Out of scope

- Choosing the architecture (that's the decision written after this).
- Building any of the product.
- [Other platforms, versions, alternatives.]

## Definition of done

- [ ] Installed, and its health check passes
- [ ] Every row has a result and a note
- [ ] A results summary: what it means for the architecture, and setup friction a real user hits
- [ ] Results committed before the decision is written

## Results summary

**What it means for the architecture:**

- What the built-in calls cover vs. what needs custom code
- How changes are detected (events? snapshot and compare?)
- Write and undo behavior (what label the user sees, is it one step?)
- Surprises to handle (raw enums, nulls, anything that blocks or freezes)

**Setup friction a user would hit:** each install step, and whether the target user would do it.
