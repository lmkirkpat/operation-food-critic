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
