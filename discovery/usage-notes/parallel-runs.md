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


---

### Run 2: first Figma run, Sprint 3 flow map (2026-11-27)

**Goal:** the flow map and screen list for the four Sprint 3 flows, drawn on the Figma "Flow
map" page. Also tests `decisions/002`: does ui-designer, as a subagent, get the Figma tools?

**Numbers handed out:** none. Figma file `ErSgLV2wOBzkWg3BxV3HuG` (created by the cockpit,
pages set up with the first real `use_figma` write at 14:41).

**Waves:**

| Wave | Agent | Task | Worktree? | Start | Hand-back | Wall-clock | Outcome |
|---|---|---|---|---|---|---|---|
| 1 | ui-designer | `design/mockups/sprint-3/flow-map.md` + Figma flow map | no (no Bash) | 14:43 | 14:48 | 5 min (300 s) | done |
| 2 | ui-designer (resumed) | Builder's 3 decisions: Lists tab, log via place page, clickable log A/B on Wireframes page | no (no Bash) | 17:50 | 17:57 | 7½ min (449 s) | done |
| 3 | ui-designer (resumed) | Builder picked log A + "+" straight to log: redraw Log lane, archive B, add clickable "+" entry | no (no Bash) | 18:15 | 18:18 | 3¼ min (194 s) | done |
| 4 | ui-designer (resumed) | Wireframe the other 14 screens + 6 state frames, wired, 4 starting points; moods guessed (builder decision) | no (no Bash) | 18:20 | 19:12 | 52 min (3130 s); lid closed at 18:28, so only ~8 min fully awake | done |

**Guardrails:** ownership hook blocks 0; the only repo file it wrote was `design/mockups/sprint-3/flow-map.md`
(its row). In Figma it touched only the "Flow map" page, as asked (cockpit checked the page).

**Quality:** 14 screens plus states, with a cut list and three least-sure decisions (tab bar,
where logging starts, one log screen vs three). Cockpit screenshot of node `3:2`: no clipped
text or overlaps. Not yet reviewed by design-reviewer or the builder.

**What broke or surprised:** nothing. The subagent got the `mcp__plugin_figma_figma__*` tools
from its `tools:` line, and all three of its Figma calls (read, build, screenshot) worked first
time, with no rate limits. It built two small local components (`Flow/Screen`, `Flow/Link`) so
box text is editable through properties.

**Wave 2 surprise:** one Figma error, `Error: in set_flowStartingPoints: Found duplicate input
nodeIds`. Figma adds a "Flow 1" starting point on its own when a frame gets its first tap link;
the agent replaced it on retry. Worth knowing for every prototype wiring task.

**Wave 4 surprise:** the laptop lid closed at 18:28 (power log: clamshell sleep until 21:11),
eight minutes into the wave. The agent kept going only during brief maintenance wakes, so two
calls went silent: `MCP server "plugin:figma:figma" tool
"get_screenshot" sent no response or progress for 582s; aborting.` and `... tool "use_figma"
sent no response or progress for 1101s; aborting.` The use_figma write had landed anyway (a
read confirmed it), so a timeout is not proof a write failed: read before retrying. No
rate-limit errors. The cockpit's own screenshot after hand-back also stalled (533 s), started
in a brief wake at 19:13 that ended at 19:13:08. Lesson: keep the Mac awake during a long
agent run with the lid open (`caffeinate -i` only blocks idle sleep; closing a MacBook lid
still sleeps it, except in clamshell mode with power and an external display), and don't blame the server until the power log is
checked. Figma
auto-added "Flow 1" to "Flow 6" starting points; the agent replaced them with four named ones.
Prototype taps for the tab bar were wired once on the tab-bar component, so every screen picks
them up.

**Builder's hands-on time:** three short rounds of decisions between waves (tabs, logging
entry, A vs B), clicking both log options in Present mode. Resuming the same agent kept its
context, so each round's brief was a few lines.

**Verdict:** settles `decisions/002`'s open checks. Five minutes of wall-clock for a flow map
that would take an hour or more by hand; the open question is how much editing it needs.

## Run 3: close the Sprint 3 wireframe gaps (2026-11-30)

**Goal:** a place page for every restaurant in the prototype (data from `saved-places.csv` only),
every list filled, every visit opened, the unwired sheets and buttons linked, and moods on the
post-log place page. One ui-designer subagent works in Figma; no worktree (it has no Bash).

| Wave | Agent | Task | Worktree | Start | End | Wall-clock | Result |
|---|---|---|---|---|---|---|---|
| 1 | ui-designer (fresh) | Close the gaps in the flow map's "Prototype shortcuts" list, plus a mid-run scope addition (fake typing, live log, make and edit lists, full-width tap areas, Guidebook filters) | no (no Bash) | 11:52 | 12:28 | 36 min (2185 s) | done |
| 1b | same agent (resumed) | Move the Parts frame off the Log section (cockpit caught the overlap in a screenshot) | no | 12:30 | 12:30 | 13 s | done |
| 2 | same agent (resumed) | Round 2: search on LOG-1 + log an unsaved place, more import sources on onboarding, demo log appears in the Guidebook, multi-select cuisine filter | no | 12:41 | 12:48 | 7 min (403 s) | done |
| 2 (parallel) | ui-designer (fresh) | Map view on the Find tab: List/Map toggle, pins, preview cards. Find section only; no repo edits (flow-map.md owned by the other agent this round) | no | 12:43 | 12:54 | 11 min (646 s) | done |
| 3 | round 1-2 agent (resumed) | Settings / profile screen, then (queued mid-run) ON-2 switches without overlaid text and cuisine sheet without checkboxes: avatar on Find and Guidebook tops, PROFILE-1, source sheets, preferences, moods, data, about | no | 13:13 | 13:18 | 5½ min (325 s) | done |
| 3 (parallel) | map agent (resumed) | Map controls: mood chips filter pins, List/Map per mood, zoom in/out, Park City, recenter, Open now / Not been yet. Wires instances only; avatar on map tops comes from the round 3 agent | no | 13:16 | 13:27 | 10½ min (622 s) | done |
| 4 | round 1-3 agent (resumed) | Editable dishes on the live log and Edit this visit (rename, change or clear verdict, remove); no default verdict anywhere | no | 13:33 | 13:38 | 4½ min (279 s) | done |
| 5 | round 1-4 agent (resumed) | Dish verdict chips reordered to Skip it · Fine · Loved; bindings read back | no | 13:43 | 13:44 | 45 s | done |
| 6 | round 1-5 agent (resumed) | Bug from the builder's click-through: "Add a photo" closed the dish sheet (taps fall through to the backdrop). No-op click on every sheet panel | no | 13:45 | 13:46 | 34 s | done (20 sheets; no-op = set unused `proto/noop` var) |
| 7 | map agent (resumed) | Find filters: Open now + Not been yet combine; cuisine and distance on the list page; Mood ▾ / Cuisine ▾ dropdown chips on map and list. Suggested a variable-driven rebuild replacing the per-state frames | no | 14:14 | 14:25 | 11 min (incl. a follow-up: filter sheets to filled rows, Find gap closed) | done |
| 7b | map agent (resumed) | Bug from the builder's click-through: map chips clipped at the bottom (chip bar fixed 33 px with clip on, chips 34 px + border). 8 px padding, hug height, clip off, on both tops | no | 14:29 | 14:29 | 41 s | done |
| 8 | ui-designer (fresh) | Figma Make build kit: staged prompts + places.json from the CSV and the Figma place pages; Figma read-only (it's the submitted peer-test prototype) | no | 14:34 | 14:49 | 15 min (890 s) | done (cockpit validated the JSON: 106 + 25 places; swapped an invented creator handle for a role) |

`caffeinate -i` is running for the length of the run (Run 2's lesson).

**Result:** 24 place pages from one `WF/Place page` component, a LIST-2 for each of 6 lists,
3 visit pages, every listed gap wired, and the log, search and lists running on prototype
variables. 50 tool calls, about 335k subagent tokens. The only repo file it edited was
`flow-map.md`.

**What broke or surprised:**
- **Scope added mid-run with SendMessage.** The agent picked it up at its next tool round and
  folded it in. It replaced its own 18 per-place log screens with one variable-driven log
  screen, which was a better design than the brief asked for.
- **Couldn't reproduce "only the centre of the bar works."** The agent found the links already
  on full-width bars. It fixed the likely causes: bars with no fill (invisible hit areas added)
  and rows with no link. The builder needs to re-check this on the device where they saw it.
- **The cockpit's check caught a canvas overlap the agent's own screenshots missed:** the new
  2400×2000 white Parts frame sat on top of the Log section's L1 footer. The frame looked fine
  on its own; only the section screenshot showed it. Lesson: screenshot each section, not just
  the frames inside it, after an agent adds top-level frames.
- No Figma timeouts this run (`caffeinate -i` running, lid open).

**Not yet verified:** nobody has clicked through it in Present mode yet.

**Round 2 (12:41 to 12:54):** two ui-designer agents ran in parallel on the same Figma file for
the first time. The resumed one did round 2 (Log, Onboarding, Guidebook sections, variables,
`flow-map.md`); a fresh one built the Find map in a new "Find · Map" section. They were kept
apart by section and by giving `flow-map.md` to one owner: the map agent handed back a paste-in
and the cockpit merged it. No conflicts, no overlaps on the canvas (cockpit screenshot of each
section), no Figma timeouts. The map agent added 21 pins, 26 preview frames and its own parts
frame in about 11 minutes. Lesson: one Figma file can take two agents at once if each owns
whole sections and shared parts (tab bar, variables, components) stay with one of them.
Nobody has clicked through either round in Present mode yet.

**Round 3 (13:13 to 13:27):** the two agents ran in parallel again, this time with one shared
edit: the round 3 agent added the "Me" button to the map agent's two map-top components (and
narrowed their search bar by 46 px), while the map agent was wiring those same tops. The map
agent was told to wire the instances only and to copy the tops after the avatar landed. It did,
and all 17 new tops have the button. Its one change to an original top was a prototype setting
(the chip row scrolls sideways), which it flagged for approval. Queuing two UI fixes to a busy
agent with SendMessage worked again: it finished the profile screen, then did the fixes in the
same hand-back. Cockpit screenshots of both map tops and every new section: no overlaps. The map
agent's round added about 75 frames in 10½ minutes.

**Round 4 (13:33 to 13:38), and a bug hidden since round 1:** while adding editable dishes, the
agent found that Figma's prototype conditionals keep only **if / else**. Any third branch it had
written lost its condition, with no error. That had silently broken FIND-1 and LOG-1 typing, LOG-4
"Done", the list counts in Edit and New list, the Top rated bucket and cuisine tagging on Save,
"Go again" on the just-logged visit, and the multi-select cuisine Done. All of these had been
reported as working in rounds 1 to 3. It rewrote each as a run of single "if" checks and read
them back. Lessons:
- **A screenshot can't check prototype logic.** Every cockpit check today was a screenshot, and
  none could have caught this. The agents' "read the links back" checks only covered links, not
  conditions. Variable-driven taps need a Present-mode click-through (or a read-back of every
  conditional's branches) before they're called done.
- **A Figma API write that "succeeds" can still drop part of what it was given.** Read back what
  matters after writing it, not just the node count.
The map agent's work used frame swaps, not conditionals, so it isn't affected.

**Round 7 (14:14 to 14:25): the Find filters were rebuilt on variables.** Combinable filters
can't be done one frame per state (mood × cuisine × distance × two toggles), so the map agent
replaced 92 per-state frames, 41 captions and 32 parts with one map, one list, three filter
sheets and two preview overlays. They run on a "Find filters" collection of 155 variables and a
165-action recompute built only from single-if blocks. It checked combinations by replaying the
stored logic in code, which is better than a screenshot but still not Present mode. The cockpit's
screenshot caught one regression against an earlier builder request: the new sheets used
checkboxes, which the builder had removed from the Guidebook cuisine sheet in round 3. Lesson:
a fresh agent doesn't know the other agent's design decisions. List the builder's standing UI
rules in each brief, or keep them in the flow map where both agents read.

## 2026-12-01: stove knob into the Figma wireframe (one ui-designer subagent)

**21:02, started:** one background ui-designer (Opus) to build a "Rating dial" component set
(Unrated, 1 to 5) in the Sprint 3 file, approximate the magnetic stops with Smart Animate and a
spring, and swap it into every log screen frame. The spec change (stove knob, magnetic stops)
was done in the cockpit first and committed (`36a7e9d`, `343a42e`). Sent one follow-up right
after launch: read every stored reaction back, per the round 4 lesson above.

**Finished (agent ran about 5¾ minutes, 27 tool calls):** component set "Rating dial" (`109:4219`,
six variants) swapped into the live log screen's main component (`31:2594`, so frame `9:59`
picks it up) and into the "gyoza added" reference frame (`9:121`, set to 4 to match its enabled
Save). Cockpit screenshots of both: render as specified. Interactions read back from the file,
not just written. What Figma can't do: an On drag reaction can't also set a variable (rejected
with "Reaction at index 0 was invalid"), so the agent added a 0.33s after-delay on each rated
variant to set the rating variables; that, and key triggers inside a nested instance, still
need a Present-mode check. No magnetic pull while held, one stop per drag (left half turns
down, right half turns up). Archivo has no width axis in the file, so the dial uses plain
ExtraBold. Side effects: the log screen's Content now scrolls (the dial adds 129px), and
rating 1 now reads "Not again" instead of the old "Never again" in the shared label variable.

## 2026-12-01: real-mode kit as code, in the exported prototype (one app-builder subagent)

**22:37, started:** one background app-builder (Opus) on `main` (nothing else running, so
no worktree), applying `real-mode-prompts.md` RM0 to RM6, RM8a and RM8b as code in
`prototypes/sprint-3-make/` (`decisions/004`). RM7a/b held back: they add Leaflet, a new
dependency, which needs the builder's OK. One commit per prompt; type check and build after
each. The agent has no browser, so on-screen checks are the cockpit's after it hands back.
app-builder's ownership row gained `prototypes/**` first.

**22:41, scope change:** the builder approved Leaflet (`leaflet`, `react-leaflet`,
`@types/leaflet`). RM7a and RM7b were sent to the running agent as a follow-up message, to do
after RM8b.

**Finished:** the agent's commits ran 22:40 to 23:10 (clock, from git), 13 commits, RM0 to RM8b
then RM7a/b. Type check and build pass. Cockpit screen check in Chrome (23:16): Demo
unchanged (9:41, 105 places, drawn map 94 of 94); Real mode loads 106 places with the real clock.
Found and fixed in the cockpit (one commit): CARTO tiles now need a key (they return a watermark
tile with a 200, so the agent's headless check and the 4 s fallback both missed it); the "You"
marker swallowed taps on the cluster beside it; two buttons faded by a specificity clash
inherited from Make. Lessons: a tile server can "succeed" with an error image, so look at a
tile, not the status code. An agent with no browser can't catch tap-target overlaps. Left
open: the street map is about 55 px taller than its space, so the first tap scrolls it.

## 2026-12-10: revision 1 from peer test 002 (one app-builder subagent)

**15:20, started:** one background app-builder (Opus) on `main` (nothing else running, so no
worktree), applying `design/mockups/sprint-3/revision-1.md` R0 to R3 in
`prototypes/sprint-3-make/`. Kept to one agent in sequence, not parallel: R1 and R3 both change
`FindScreen.tsx` (about 1,100 lines), and R2 and R3 both touch the store, so parallel branches
would mostly be merge work. One commit per fix; type check and build after each. On-screen checks
and the redeploy are the cockpit's after it hands back.

**Finished:** the agent's commits ran 15:18 to 15:24 (clock, from git): 4 commits, R0 to R3,
with the type check and build passing before each. It added `FindNewPlace.tsx` and moved Save from a
link's shared helpers into `store/newPlace.ts`. It also found and fixed a bug in the
once-a-second Nominatim limit: lookups that started waiting together all went out together. It
had no browser, so every on-screen item was "met by reading code only". Cockpit screen check in
Chrome (15:26 to 15:28), on the cockpit's own dev server: every checklist item passed in Demo
and Real. That covered picking only Notion (only Notion connected), from scratch (none connected),
the map card (18 places, drawn map; 106, street map), "del taco orem" giving two real Orem
results, and adding Cubby's from the Peruvian list's Edit sheet. Fixed in the cockpit (one
commit): "1 places". Redeployed to production and tagged `prototype-deploy-2`. The deploy
command didn't return until 16:46. Lessons: one agent in sequence was the right call for about
6 minutes of work on overlapping files, and asking the agent to separate "met" from "met by reading code
only" made the cockpit's check list obvious.

## 2026-12-10: revision 1 R4, Search everywhere in every place search (one app-builder subagent)

**16:51, started:** one background app-builder (Opus) on `main`, applying R4 of
`design/mockups/sprint-3/revision-1.md`. One agent again: every screen depends on the shared
`FindNewPlace` change, so it goes first, then the five call sites, each small.

**Finished:** the agent's commits ran 16:53 to 16:55 (clock, from git): 6 commits. The first was a
shared `SearchEverywhere` row and sheet; then one commit for each of Find, Log, Lists, Onboarding
and the share demo. It removed Find's and Log's in-between own-spot screens. It found no other
place searches. Cockpit screen check in Chrome (about 16:58 to 17:12) passed every row of R4's
table: Find (cubby's to Provo, opens the place page), Log (costa vida orem to LOG-2),
onboarding (a looked-up pick matched the check and moved to 2 of 7), the share demo (Costa Vida
as a "New entry" slip), and a list's Edit sheet (5 places to 6). The check also found a bug
older than R4: Find's Results screen had no search box, so real typing on Find's home kept only the first
letter. The agent's code review couldn't see that. On the map view, the row also sat off screen.
Both were fixed in the cockpit (one commit), then redeployed and tagged `prototype-deploy-3`
(the deploy command returned at 17:20). Lesson: type into the screen with real keystrokes.
Setting an input's value from a script skips the bug that only shows up when you type.

## 2026-12-10: revision 1 R5, restaurant-only search as you type (one app-builder subagent)

- **Why one agent:** the work is mostly three shared files (`linkMatch.ts`, `SearchEverywhere.tsx`,
  `FindNewPlace.tsx`), so a parallel split would collide.
- **Before sending:** the cockpit checked the providers itself (20:00 to 20:14):
  - Photon handled partial typing and the food-only filter.
  - Nominatim's "restaurants in Provo, Utah" returned 40 places.
  - Overpass had blocked this machine's IP (on public overpass-api.de; the mirrors returned nothing), so it was dropped.
- **Spec:** 147470c. Agent sent 20:14.
- **Agent returned:** first commit 20:21, last 20:24 (c13038a to cc486f1), about 10 minutes.
  It checked all five searches itself in headless Chrome.
- **Cockpit check (about 20:25 to 20:31), typing with real keystrokes:**
  - Find "provo" showed Restaurants in Provo, with See all 40.
  - "walmart" offered only Add by name.
  - Log "del ta" put the 0.4 mi Orem Del Taco first, and the pick opened LOG-2.
  - Real "utah" showed restaurants in Utah.
- **Found:** in the map view, 5 live rows pushed the map off screen. Capped at 2 (36ad5bb).
- **Lesson:** run oxfmt without the project config, and a whole file gets reformatted.
  Check `git diff --stat` after formatting.
- **Deploy:** the first deploy returned "retry deploy", and the retry was ready at 20:32.
  Tagged `prototype-deploy-4`.
- **After the deploy (about 21:00):** the builder, testing Real mode on a phone, got "can't reach
  the map" for every new name. Photon was refusing every connection, both from this machine and
  from the web-fetch agent's separate network, so it was down for everyone, not just us. The fix
  (0489480, tagged `prototype-deploy-5`): name search falls back to Nominatim, near first, food
  places only. Town results ("provo") need Photon and are skipped while it's down.
- **Lesson:** a free service with no backup is a single point of failure, even in a prototype.
  This counts toward the search-provider review in the stack decision.
