# [Feature]: usage notes

Live runs of [feature] (spec NNN) on [the real project or input]. Each session logs results
against the success criteria in `specs/NNN-*/spec.md`. Timings and cost come from [log file and
script].

## Session N: YYYY-MM-DD ([task IDs], [user story])

One or two lines: what was run, the starting state, anything unusual (a reset, a fresh record).

### Steps ([quickstart section])

| Step | What happened | Matches the expected result? |
|---|---|---|
| a. | | Yes / **No: problem 1** |

### SC-NNN: [criterion, with its sample, e.g. "10 checks, ≥ 3 partial, ≥ 2 wrong, ≥ 1 undone"]

| # | Attempt type | What I did | Tool's verdict | My verdict (ground truth) | Agree? |
|---|---|---|---|---|---|
| 1 | | | | | ✓ / **✗** |

Mix: N partial, N wrong, N undone. **N of N agree.**

### SC-NNN: speed and cost

| Measure | Value | Target | Pass? |
|---|---|---|---|

### Findings and fixes

- **[Finding, as a fact].** Cause, if known. **Fix:** the file changed and the commit. **Eval case
  added:** NN-name.

**Caveat:** [builder-as-user? one session? what would make this count?]

## To fix later

- **[Problem].** What happens, the file and line, the proposed fix, and the test to add.

## Edge cases to plan for

Overlaps found in live use that future features must test (see `/overlap-audit`).
