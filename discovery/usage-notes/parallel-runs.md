# Parallel runs: time and quality

One section per parallel run, filled in **while the run happens**, not after. The signals in
`decisions/001` are checked against these notes. Template from MSB 341.

## Template

### Run N: <what was built> (YYYY-MM-DD)

**Goal:** what the run had to produce, and which "done looks like" item it serves.

**Numbers handed out:** specs, decisions, eval cases (so collisions can be checked).

**Waves:**

| Wave | Agent | Task | Worktree? | Start | Hand-back | Wall-clock | Outcome |
|---|---|---|---|---|---|---|---|
| 1 | persona | one line | yes/no | HH:MM | HH:MM | min | done / blocked / redo |

**My hands-on time:** minutes I spent prompting, reading hand-backs, answering questions and
merging (not waiting).

**Solo estimate:** how long the same work would have taken me in one session, and why.

**Guardrails:**

| Check | Count | Notes |
|---|---|---|
| Ownership hook blocks | | which agent, which file, was the block right? |
| Git guard blocks | | |
| Shared-resource waits | | none yet; see `.claude/README.md` rule 4 |
| Files outside the persona's row at merge (`check-branch.mjs`) | | |
| Merge conflicts | | which file; does the ownership table need a fix? |
| Two agents edited the same file | | `decisions/001` signal |
| Designer ↔ spec-writer question rounds | | `decisions/001` signal: more than two means merge them |

**Quality:**

| Output | Reviewer findings | Redo needed? | Better or worse than solo, and why |
|---|---|---|---|
| | | | |

**What broke or surprised:** hand-backs that needed more context, agents that stopped early,
prompts that should change.

**Verdict:** faster or slower than solo, worth it or not, and what changes before the next run.

---

### Run 1: first user research — Beli prep, import sources, alternatives (2026-10-26)

**Goal:** a simple first test of the agent team, producing the research behind Sprint 1's
decisions: the Beli side-by-side script (next step 2), what each saved-places source can export
(biggest open risk), and the other alternatives. Feeds the feature list and `decisions/002`.

**Numbers handed out:** none (no specs, decisions or interviews).

**Waves:**

| Wave | Agent | Task | Worktree? | Start | Hand-back | Wall-clock | Outcome |
|---|---|---|---|---|---|---|---|
| 1 | user-researcher (A) | Beli desk research + side-by-side script | no (no Bash) | 13:30 | 13:33 | 2¼ (135 s) | done |
| 1 | user-researcher (B) | Import sources + alternatives | no (no Bash) | 13:30 | 13:35 | 3¾ (223 s) | done |

**Design:** two Sonnet researchers, disjoint files, neither edits `insights.md`; the cockpit
merges their proposed beliefs. Agents can't run Beli (iOS, builder's account), so A writes the
script and the builder runs it.

**My hands-on time:** about 5 minutes (approve the plan, read hand-backs). Cockpit merged the
beliefs into `insights.md` and committed.

**Solo estimate:** 1 to 2 hours of reading vendor docs and writing it up in one session.

**Guardrails:**

| Check | Count | Notes |
|---|---|---|
| Ownership hook blocks | 0 | both stayed in `discovery/` |
| Git guard blocks | 0 | researchers have no shell |
| Files outside the persona's row | 0 | main tree, checked `git status` |
| Two agents edited the same file | 0 | disjoint files by design; `insights.md` left to the cockpit |

**Quality:**

| Output | Reviewer findings | Redo needed? | Better or worse than solo, and why |
|---|---|---|---|
| `competitors.md` (Beli), Beli script | not reviewed | no | Better coverage, honest sourcing: flagged that "no import" rests on a rival's page |
| `import-sources.md`, `alternatives.md` | not reviewed | no | Found the share-target constraint that bears on `decisions/002` |

**What broke or surprised:** several vendor help pages wouldn't load (Beli help, Instagram,
Pinterest, Google Maps help), so some claims rest on secondary sources, labelled as such. Both
agents independently found that import is the gap and that place lookup is the hard step.
Neither could report time (no clock), as expected.

**Verdict:** worth it for research: a few minutes of wall-clock for two parallel desk studies with
no collisions. The limit is evidence strength: all Hunch until the builder runs the Beli script
and opens real exports.

