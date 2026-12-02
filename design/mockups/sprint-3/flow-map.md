# Sprint 3 flow map and screen list

Written 2026-11-27 by ui-designer, for the Sprint 3 wireframe prototype (`sprints/sprint-3-plan.md`).
Revised the same day after the builder decided the tab bar, the way into logging, the log screen
and how moods work (see "Decisions").

The same map is drawn in Figma on the "Flow map" page (file `ErSgLV2wOBzkWg3BxV3HuG`, node `3:2`).
All 16 screens are wireframed and clickable on the "Wireframes" page (see "Wireframes in Figma"
at the bottom). The three-step log option that wasn't chosen is kept on the "Archive" page.

Phone first, platform still undecided (`decisions/003`, not yet made). Anything that depends on
the platform is marked **[platform]**.

## What the prototype has to prove in about 10 minutes

A peer who isn't the builder taps through these jobs:

1. Bring in my saved places (onboarding, the hook).
2. Find a place: "where was that place I saved?" and "what do I feel like?"
3. Open one of my lists.
4. Log a visit fast: rating, dishes, a note, before I forget.
5. Look back at what I've logged (guidebook).
6. Save a new place from an Instagram post (share sheet, the biggest open risk).

The prototype uses the builder's 106 places as built-in data, so the peer never connects a real
account. Suggested peer tasks are at the bottom.

## Navigation shell

Four tabs, always visible after onboarding: **Find** | **Lists** | **+ Log** | **Guidebook**.

Two ways into logging, both ending on the one log screen (LOG-2): **"+ Log"** finds the place
first (LOG-1) and goes straight to LOG-2, and the **Log a visit** button on a place's page (FIND-3)
opens LOG-2 for that place.

## Flow 1: Onboarding (ON)

The hook is the first import. The aim is to get to "106 places in one place" with as few
questions as possible, and to only ask the user about entries the app isn't sure of.

| Step | Screen | What the user does | Ways in | Ways out |
|---|---|---|---|---|
| 1 | **ON-1 Welcome** | Reads one line of pitch, taps "Bring my saves in" | First launch | ON-2; "Start from scratch" → FIND-1 (empty) |
| 2 | **ON-2 Pick sources** | Ticks where saves live: Instagram, Notion, Google Maps, a spreadsheet (CSV). Taps "Pull them in" | ON-1 | ON-3; back → ON-1 |
| 3 | **ON-3 Pulling them in** | Watches places land, counter climbing. Can leave it running | ON-2 | Auto → ON-4 when done; "Keep going in the background" → FIND-1 with a progress pill |
| 4 | **ON-4 A few to check** | Confirms only the fuzzy matches, one card at a time: saved as "que lo que dominican food", is it **KeLoKe Dominican Restaurant**? Yes / Pick another / Skip. Ends on a summary: "106 places in. Future you says thanks.", which also says "We guessed moods for your places. Fix them any time." | ON-3 | "Take me to my places" → FIND-1; "Check later" → FIND-1 with a badge |

Imported Instagram collections and Notion lists ("Date Night in SLC") become lists on the Lists
tab (LIST-1) as part of the import. No extra step.

**States that matter for the wireframe**

- ON-3 **partway** (drawn): "64 of 106 in. Still digging through Instagram." Per-source rows:
  Notion done (18), Instagram 45 of 90, Google Maps done (1).
- ON-3 **can't connect**: one source fails ("Instagram's not answering. Try again, or skip it for
  now."), the others carry on. A failed source never blocks the rest.
- ON-3 **export is slow**: Instagram and Notion exports can take hours to days
  (`import-sources.md`). The screen says so and lets the user leave: "Instagram takes its time.
  We'll ping you when it lands."
- ON-4 **nothing to check**: skips straight to the summary.
- ON-4 **one post, many places**: a roundup post ("12 sandwich spots in SLC") shows as one card
  with 12 places ticked by default (Caputo's Market & Deli, Feldman's Deli, Silverside Deli,
  Moochie's...).

## Flow 2: Find a restaurant (FIND)

Two ways of asking, on one screen: **recall** ("where was that place?": search by name, even a
half-remembered one) and **mood** ("what do I feel like?": mood, cuisine, distance). With 100+
places, search and filters matter from day one (`saved-places.md`).

**Change:** FIND-1 no longer has a "My lists" row. Lists have their own tab now, so the row would
be a second door to the same place and would push mood and cuisine down the screen. FIND-2 is now
only for filter results; a list opens as LIST-2.

| Step | Screen | What the user does | Ways in | Ways out |
|---|---|---|---|---|
| 1 | **FIND-1 Find** | Types in search ("ramen"), or taps a mood (Cozy, Quick bite, Date night, Late night, Brunch, Sweet tooth), a cuisine, or "Near me". Moods filter on the tags the app guessed for each place (decision D); a one-line note says they're guesses. A List / Map toggle under search opens the **Find map**: every saved place as a pin, the same mood chips and search on top, a count, zoom and recenter. Tapping a pin shows a preview card (name, cuisine and distance, saved note, two guessed moods, Open); Open goes to FIND-3. Zooming out groups pins into numbered clusters and lists what's off the map | Find tab; end of onboarding | FIND-2 (filter); FIND-3 (search hit, straight to the place) |
| 2 | **FIND-2 Results** | Scans matches with distance and the saved note; flips to the map (only this filter's places; List returns here); narrows with filter chips (Open now, Under 15 min, Not been yet) | FIND-1 | FIND-3; back → FIND-1 |
| 3 | **FIND-3 Place** | Sees everything about one place: cuisine, distance, why it was saved ("No reservations; Google waitlist."), where it came from (Notion), lists it's on, past visits. **Moods** (Cozy, Quick bite, Late night), marked as guessed with a sparkle icon and a dashed outline until the user keeps or changes them; "Edit moods" opens a sheet. Directions, Add to list, **Log a visit** | FIND-2; FIND-1 search; LIST-2; GB-2 ("Go again"); SH-1 ("Open in app") | **Log a visit → LOG-2** (the second way into logging); Directions **[platform: opens Maps]**; back |

**States that matter**

- FIND-1 **first run, nothing imported** ("Start from scratch"): empty, with two ways forward:
  "Bring saves in" → ON-2 and "Add a place" (search).
- FIND-1 **import still running**: progress pill at the top, "64 of 106 in".
- FIND-1 **searching** (drawn): "ramen" typed, Asa Ramen as the one match, "Search everywhere".
- FIND-2 **no results** (drawn): "Nothing Peruvian within 2 miles. Your 2 saved Peruvian spots
  are in Colorado: The Red Llama (Lone Tree) and Rosario's Peruvian Restaurant (Longmont).
  Planning a trip?" with "Show them anyway" and "Clear filters". Never a dead end.
- FIND-3 **Edit moods sheet** (drawn): the place's moods at the top (kept ones solid, a remaining
  guess still dashed with its sparkle), more moods to add, "+ Make your own mood", Done. Editing a
  mood confirms it, and confirmed moods lose the guessed mark.
- FIND-2 **location off**: distance sorting becomes "Turn on location to sort by distance", list
  falls back to A to Z **[platform: permission prompt]**.
- FIND-3 **not been yet** vs **been** (shows last visit, rating, top dish) vs **closed or moved**
  (The Pines: "Temporarily closed, as of Nov 2026", kept, greyed, with a note, not deleted).
- FIND-3 **several locations** (Holy Taco: Orem and Pleasant Grove): a location switch, nearest
  first.

## Flow 3: Lists (LIST)

The user's own lists, on their own tab. Most arrive with the import: Instagram collections and
Notion pages become lists ("Date Night in SLC", 5 places; "Peruvian", 2).

| Step | Screen | What the user does | Ways in | Ways out |
|---|---|---|---|---|
| 1 | **LIST-1 My lists** | Scans their lists (name, place count, where it came from: Instagram, Notion, made here). Taps one, or "+ New list" | Lists tab | LIST-2; "+ New list" → name-it sheet (a state of LIST-1, not a screen), then LIST-2 for the new list |
| 2 | **LIST-2 List detail** | Sees the places on one list: name, cuisine, distance, saved note, been or not. List / map toggle. "Edit" opens a sheet to rename the list or add places (search) | LIST-1 | FIND-3 (tap a place); back → LIST-1 |

Creating, renaming and adding places are sheets over LIST-1 and LIST-2, not screens. They hold one
field or one search, so a full screen would be overkill. Adding a place to a list from the place
itself stays on FIND-3 ("Add to list").

**States that matter**

- LIST-1 **no lists yet** (started from scratch, or the import had none): "No lists yet. Make one
  for date nights, road trips, whatever." with "+ New list".
- LIST-1 **new-list sheet**: one name field, "Make it" button (pressed, then saving, then done).
- LIST-2 **empty list** (just made): "Nothing on here yet. Add a place." opens the add sheet.
- LIST-2 **a closed place on a list**: kept, greyed, marked "Temporarily closed".
- LIST-2 **one place on several lists**: shows normally on each; FIND-3 lists them all.

## Flow 4: Log a visit (LOG)

Speed beats completeness: the visit is saved the moment there's a rating. Dishes and the note are
optional and can be added later. The rating is the moment that gets the delight (big tactile
control, haptic tick per step **[platform]**, a small celebration on save, reduced-motion safe).

**Two ways in, one log screen.** "+ Log" → LOG-1: if location is on, it guesses where you're
standing and asks you to confirm; if location is off, a search bar opens, you type the name and
tap the restaurant. Either way you go **straight to LOG-2**. The second way in is the **Log a
visit** button on a place's page (FIND-3), which opens LOG-2 for that place.

| Step | Screen | What the user does | Ways in | Ways out |
|---|---|---|---|---|
| 1 | **LOG-1 Confirm or search** | Location on: "You're at Asa Ramen?" with "Yes, log it" / "Not here" (Not here opens search), plus other saved places nearby (Holy Taco, Carnitas el 7 Machos). Location off: the search bar is open with the keyboard up; type "asa", tap Asa Ramen (saved places first, then "Search everywhere") | + Log tab; GB-1 empty state | LOG-2 for the confirmed or picked place; Cancel → wherever they were |
| 2 | **LOG-2 Log the visit** | One screen, top to bottom: rate the place (the big control), date (today, tap to change), dishes (each with skip / fine / loved), a note. "Save visit" | LOG-1; FIND-3 "Log a visit"; GB-2 "Edit this visit" | LOG-3 (add a dish); LOG-4 (save); Cancel → asks "Keep this draft?", then back where it started |
| 3 | **LOG-3 Add a dish** (sheet) | Types a dish ("Gyoza"), taps skip / fine / loved, optional photo **[platform: camera]**. "Add another" or "Done" | LOG-2 | Back to LOG-2 with the dish in the list |
| 4 | **LOG-4 Logged** | Sees the payoff: "Saved. Future you says thanks." The place's card with its new rating and dish count. "See it in my guidebook" or "Done" | LOG-2 save | GB-2 (this visit); "Done" → back where the log started (FIND-3 in the prototype, now showing the visit) |

**States that matter**

- LOG-1 **location on, guess right** (one tap), **guess wrong** ("Not here" opens search),
  **location off** (search open from the start), **no match** ("Not in my places" → search all,
  or "Add it as my own spot").
- Log screen **Save disabled until there's a rating**; the button says why ("Rate it to save").
- Log screen **saving**: the button shows it was pressed and is working (spinner in place of the
  label, fixed width, can't double-tap), then LOG-4.
- Log screen **draft resumed**: "Picking up where you left off at Asa Ramen" if the app was
  closed mid-log.
- Log screen **offline**: saves locally, "Saved on this phone. It'll sync when you're back
  online."
- Log screen **a place you've been before**: shows "Last time: 4 of 5, loved the tonkotsu" so
  this visit adds to the record instead of overwriting it.

### Tap count: via the place page vs direct (the direct flow was chosen)

Counted from the moment the user decides to log, up to the log screen being open:

| Starting point | Via FIND-3 (considered) | **Direct (chosen)** | Difference |
|---|---|---|---|
| "+", location on, guess right | 3 taps: +, Yes, Log a visit | **2 taps: +, Yes** | direct saves 1 tap and 1 screen |
| "+", location off | 3 taps + typing: +, (type), tap result, Log a visit | **2 taps + typing** | direct saves 1 tap and 1 screen |
| Already on the place page | 1 tap: Log a visit | 1 tap | none |

A rating-only log adds 2 more taps (rate, Save): 4 taps direct from "+", against 5 via FIND-3.

Going via FIND-3 would have given one way into logging and a look at past visits first. The
builder chose direct (decision B below) because the "just walked out, phone out" moment is the one
the app promises to make fast. The trade-off to watch: a wrong guess is now caught on LOG-1 and in
LOG-2's header (the place name is the first line), not on a full place page. If peers log the
wrong place, add a "Change place" link next to the name on LOG-2 before going back to the detour.

## Flow 5: Guidebook (GB)

The user's own history: every visit, newest first, with what they ate. This is the "I forget the
details" answer, and the part Beli doesn't do per visit (`insights.md` belief 4, untested).

| Step | Screen | What the user does | Ways in | Ways out |
|---|---|---|---|---|
| 1 | **GB-1 Guidebook** | Scrolls visits by month (place, date, rating, dishes as small chips). Sorts or filters: Newest, Top rated, Cuisine. Header line: "7 visits, 16 dishes, 3 cities" | Guidebook tab; LOG-4 | GB-2; empty state "Log your first" → LOG-1 |
| 2 | **GB-2 Visit** | Reads one visit in full: rating, every dish with its verdict, the note, photos. "Edit this visit", "Go again" (→ the place, where Log a visit starts a new visit) | GB-1; LOG-4 | FIND-3; LOG-2 (edit); back → GB-1 |

"Edit this visit" opens LOG-2 with the visit filled in. A new visit at the same place goes
through "Go again" → FIND-3 → Log a visit, or "+ Log".

**States that matter**

- GB-1 **empty** (drawn; true for everyone right after onboarding, since imports are places to try, not
  visits): "No visits yet. Your first one goes here." with a button into LOG-1. This is the
  prototype's natural "before", and the peer sees it fill after the log flow.
- GB-1 **one visit** (right after the first log): the list isn't a wall yet. Show it warmly, not
  as a sad short list.
- GB-2 **visit with only a rating** (no dishes, no note): shows "Add what you ate" as a prompt, not
  empty headings.

## Extra: Save from Instagram (SH), the biggest open risk

The bar is Instagram's own save: about **2 seconds** from the open post (Beli took 45 s,
`discovery/usage-notes/beli-2026-10-26.md`). So this is one sheet, over Instagram, with one tap to
save. It's a single screen in the prototype, shown as a separate entry point on the map.

| Step | Screen | What the user does | Ways in | Ways out |
|---|---|---|---|---|
| 1 | **SH-1 Save from a post** (share sheet) | In Instagram, Share → this app. The sheet shows the place it found ("Hide & Seek, Salt Lake City, from @speakeasyhs") with **Save** big and first; "Add to a list" and "Add a note" are optional, below | Instagram share sheet **[platform: needs a native share extension on iPhone; a web app would need a Shortcut or paste box, `import-sources.md`]** | Save → sheet closes, back in Instagram (a quick "Saved" tick); "Open in app" → FIND-3 |

**States that matter**

- SH-1 **found it** (the 2-second path).
- SH-1 **one post, many places**: "This post has 12 spots" with all ticked, Save all.
- SH-1 **not sure which place**: two or three candidates to tap, or "Type the name".
- SH-1 **no place at all** (a pop-up like Uncle Boggy's): "Save it as my own spot" with just a
  name and note. Beli dead-ends here; we shouldn't.
- SH-1 **no connection**: "Saved the link. I'll work out the place when you're back online."

## Extra: Profile and settings (PROFILE), added 2026-11-30

No fifth tab. A small round "Me" button sits at the top right of Find (FIND-1 and both map tops)
and Guidebook (GB-1 and its states), and pushes PROFILE-1; Back returns to wherever it was opened.

| Step | Screen | What the user does | Ways in | Ways out |
|---|---|---|---|---|
| 1 | **PROFILE-1 Profile & settings** (one scrolling screen) | Sees "You" and the stats (106 places saved, visits, dishes rated, cities); checks which sources are connected and when they last imported; flips preferences (Location, Distance miles/km, Guidebook opens on Newest/Top rated, Guessed moods); opens My moods; exports a CSV or starts over; sends feedback | "Me" button on Find and Guidebook | Source sheet; My moods sheet; Start over sheet; Back |
| 2 | **Source sheet** (one per source) | "Import again", "Disconnect" or "Connect"; on Instagram, "Save from Instagram in one tap" explains the share sheet | PROFILE-1 source row | Done; the Instagram row opens the Save from Instagram flow |
| 3 | **My moods sheet** | Sees the 9 moods the app guesses from; "+ Make your own mood" | PROFILE-1 | Done |
| 4 | **Start over sheet** (destructive confirm) | "Cancel, keep everything" first, then "Yes, delete everything" | PROFILE-1 | Either closes the sheet in the prototype |

## Extra: Real mode in the Make build, added 2026-12-01

The coded Make build gets a Demo | Real switch in Profile (`figma-make/real-mode-prompts.md`).
Demo is everything above, unchanged, for testers. Real uses the phone's clock and location,
starts from the 106 places with no visits (the seed visits are invented), and keeps what you log
in that browser. In both modes, Directions opens Maps, "Add a photo" takes real photos, Find's
search also finds dishes, the app installs to the Home Screen, and "Save from a link" turns a
pasted caption, or a share through an iPhone Shortcut, into a place, timing each save against
Instagram's 2 seconds. Real mode places pins from each address (geocoded 2026-12-01). Still fake:
hours from the data, four places without a geocoded spot, no sync, and
onboarding's import.

## Screen list

**16 screens.** States are drawn as variants of their screen, not counted as screens.

| ID | Name | Flow | Purpose | Key elements |
|---|---|---|---|---|
| ON-1 | Welcome | Onboarding | Say what this is in one line and start the import | App name, one-line pitch, "Bring my saves in", "Start from scratch" |
| ON-2 | Pick sources | Onboarding | Choose where saves live | Source rows with toggles (Instagram, Notion, Google Maps, Spreadsheet), a line on how long each takes, "Pull them in" |
| ON-3 | Pulling them in | Onboarding | Show progress and let the user leave | Big counter (64 of 106), per-source rows (done / in progress / failed), "Keep going in the background" |
| ON-4 | A few to check | Onboarding | Confirm only fuzzy matches; end on the payoff | Card: saved text vs matched place, Yes / Pick another / Skip, "3 of 9" counter, summary end state |
| FIND-1 | Find | Find | Answer "where was it?" and "what do I feel like?" from one screen | Search bar, mood filters (on guessed tags) with a "guessed" note, cuisine chips, Near me, recently saved, tab bar (no lists row) |
| FIND-2 | Results | Find | Scan matches for a filter | Active filter chips, rows (name, cuisine, distance, saved note), list / map toggle, no-results state |
| FIND-3 | Place | Find | Everything about one place, and the second way into logging | Name, cuisine, distance, mood chips (guessed: sparkle icon and dashed outline) with "Edit moods" (sheet), why I saved it, source, lists, visits, Directions, Add to list, **Log a visit** |
| LIST-1 | My lists | Lists | See and open my lists | List rows (name, count, source), "+ New list" (sheet), empty state |
| LIST-2 | List detail | Lists | The places on one list | Place rows (name, cuisine, distance, saved note, been or not), list / map, Edit (sheet), empty-list state |
| LOG-1 | Confirm or search | Log | Find the place to log, then go straight to LOG-2 | Location on: "You're at Asa Ramen?", "Yes, log it" / "Not here", nearby saved places. Location off: open search bar, saved-place results, "Search everywhere" |
| LOG-2 | Log the visit | Log | Capture the visit on one screen | Big rating control, date, dish list with verdicts, "+ Add a dish", note, Save (pressed and saving states) |
| LOG-3 | Add a dish | Log | Add one dish quickly | Sheet: dish name, skip / fine / loved, optional photo, Add another / Done |
| LOG-4 | Logged | Log | Reward the save | "Saved. Future you says thanks.", place card with new rating, See it in my guidebook, Done |
| GB-1 | Guidebook | Guidebook | Look back at every visit | Stats line, sort and filter, visits by month, empty state |
| GB-2 | Visit | Guidebook | Read one visit in full | Rating, dishes and verdicts, note, photos, Edit this visit, Go again |
| SH-1 | Save from a post | Share (entry) | Save a place from Instagram as fast as Instagram's own save | Found place, Save (primary), Add to a list, Add a note, many-places and not-sure variants |

## What I cut, and why

- **Sign in / account.** Not needed to test the jobs; adds a screen nobody learns from.
- **Location permission screen.** Asked in context the first time "Near me" is tapped or "+ Log"
  wants to guess (system prompt), not as an onboarding step.
- **Connect-account screens per source** (Instagram data download, Notion sign-in). Built-in data
  in the prototype; ON-3 stands in for them. Real versions depend on what each export contains
  (still unverified).
- **Create, rename and add-to-list as screens.** They're sheets on LIST-1 and LIST-2.
- **Map as its own screen.** A toggle on FIND-2 and LIST-2.
- **Photo capture flow.** One optional photo button on LOG-3.
- **The three-step log (option B: LOG-B1 rate, LOG-B2 dishes, LOG-B3 note).** Built as a
  clickable option, not chosen (decision C). Kept on the Figma "Archive" page, not deleted.
- **Edit visit as its own screen.** Reuses the log screen.
- **Dish browsing** ("best dishes I've had"), stats screen, Beli-style rank-by-comparison,
  anything social. Good ideas for later, not this test.
- **Duplicate and closed-place management screens.** Handled as states on ON-4, FIND-3 and LIST-2.
- **Settings.**

## Decisions

**A. Tab bar: decided by the builder, 2026-11-27.** Four tabs: Find | Lists | + Log | Guidebook.
Lists get their own tab so a person's own lists are easy to reach and organized. *Was the other
option:* three tabs with lists inside Find. Consequence: FIND-1 drops its "My lists" row.

**B. Way into logging: decided by the builder, 2026-11-27 (direct).** "+" confirms or searches
for the place (LOG-1) and goes **straight to LOG-2**: 2 taps from "+" to the log screen. The
place page's "Log a visit" button stays as the second way in. *Rejected:* "+" landing on FIND-3
first and logging only from its button (3 taps, one extra screen; tap table above). An earlier
revision the same day drew that version before the builder settled on direct.

**C. One log screen vs three steps: decided by the builder, 2026-11-27 (one screen).** LOG-2 holds
rating, dishes and note together, and the visit saves the moment there's a rating; dishes come in
through the LOG-3 sheet. *Rejected:* three steps (rate → dishes → note), which gave each idea its
own screen and its own small reward but cost two extra "Next" taps on a full log. Both were built
as clickable wireframes; option B is kept on the Figma "Archive" page.

**D. Where moods come from: decided by the builder, 2026-11-27 (guessed by the app, editable).**
The app guesses each place's moods ("Cozy", "Quick bite", "Date night", "Late night"...) from the
cuisine, the saved note and the source post, at import and on every new save. Guessed moods are
marked as guesses, with a sparkle icon and a dashed outline, not color alone, until the user
keeps or changes them. On FIND-3, "Edit moods" opens a sheet to add or remove them. FIND-1's mood
filters use these tags. ON-4's summary says it in one line: "We guessed moods for your places.
Fix them any time." *Rejected:* the user tags every place (too slow for 106 places), and no moods
for now (loses "what do I feel like?", one of the two moments the app has to make fast). Not
settled here (spec work): how the guess is made, and if it uses AI, its eval set
(`/eval-set`).

## Suggested peer test (about 10 minutes)

1. "You've got restaurants saved all over the place. Get them into the app." (ON-1 → ON-4)
2. "You can't remember the name of the ramen place you saved. Find it." (FIND-1 search → FIND-3)
3. "It's Friday, you want somewhere cozy for a date. Find one." (FIND-1 mood → FIND-2 → FIND-3,
   or Lists → Date Night in SLC → LIST-2 → FIND-3; watch which they pick)
4. "You just ate at Asa Ramen. Log it: you loved the tonkotsu, the gyoza were fine." (+ Log →
   LOG-1 → LOG-2 → LOG-3 → LOG-2 → LOG-4)
5. "Next month: what did you have at Asa Ramen?" (GB-1 → GB-2)
6. "You see a post about Hide & Seek on Instagram. Save it." (SH-1, from the "Save from
   Instagram" starting point)

## Wireframes in Figma

Low-fi greyscale, iPhone size (393×852), one section per flow-map lane on the "Wireframes" page.
Every frame has a caption above it saying what to tap.

Updated 2026-11-30: every place, list and visit now opens its own screen. The log, search and
lists are "live": they run on prototype variables (the "Prototype state" collection), so taps
change what's on screen and carry across screens.

| Section | Frames |
|---|---|
| Log a visit | LOG-1 (location on, with a "Somewhere else? Search my places" bar under the guess), LOG-1 search (fake typing "a", "as", "asa"), FIND-3 second way in (now with moods), **LOG-2 live** (one screen for every place), LOG-3 static sheet and LOG-2 with gyoza (reference only, out of the click path), LOG-4 (shows the logged place, rating and dish count), FIND-3 after the visit (now with moods), LOG-3 overlay sheets for dish 1 and dish 2, LOG-1 Search everywhere (fake typing "way", "wayback"; Wayback Burgers, not in my places) |
| Onboarding | ON-1, ON-2 (six sources, each row switches on and off: Instagram, Notion, Google Maps saved lists, Apple Notes, Pinterest, a spreadsheet), ON-3, ON-3 partway (64 of 106), ON-4, ON-4 summary, ON-4 Pick another (overlay, search "dominican") |
| Find | FIND-1, FIND-1 searching (fake typing "r" → "ramen", results narrow), FIND-2 no results (Peruvian), FIND-3 Asa Ramen, FIND-3 Edit moods sheet (Asa Ramen), FIND-2 Peruvian at any distance ("Show them anyway"); in the "Find · Map" section (rebuilt on variables): FIND map (one frame, all filters), FIND-2 Results (one list, same filters), FIND map zoomed out (clusters 69 / 22 / 4, "95 of 106"), Mood, Cuisine and Distance sheets (overlays), pin preview bottom and top (overlays, text from variables); in "Find · Map · zoom": the Utah County close-up (follows the filters) and Park City (4 pins) |
| Place pages (new) | 24 place pages (instances of `WF/Place page`), each with its own Edit moods sheet (instances of `WF/Edit moods sheet`) |
| Lists | LIST-1 (live names and counts, plus "Road trip eats" once made), LIST-2 for each of the 6 lists, New list sheet (overlay), Edit list sheet for each list (overlay: rename, remove, add) |
| Guidebook | GB-1 (with a "Today" row once you log a visit), GB-1 empty, GB-2 Asa Ramen, GB-2 Holy Taco, GB-2 Caputo's, GB-1 Top rated (the new visit sits in its rating bucket), GB-1 filtered by cuisine (multi-select, one frame for any mix), Cuisine pick sheet (overlay; a picked row turns dark with a bold label and a check; Done and Clear all), GB-2 for the visit you just logged |
| Save from Instagram | Instagram post (placeholder), SH-1 share sheet, back in Instagram with the "Saved" toast, SH-1 Pick another (overlay) |
| Profile (new) | PROFILE-1 Profile & settings (scrolls), source sheets for Instagram, Notion, Google Maps saved lists, Apple Notes, Pinterest and a spreadsheet (overlays), My moods sheet (overlay), Start over confirm (overlay) |

The "Me" profile button (`WF/Profile button`) sits top right on FIND-1, GB-1, GB-1 empty, GB-1 Top
rated, GB-1 filtered, and inside the Find map top and `WF/Find list top`, so every Find map and
results frame has it.

Parts used to build these, in "Wireframe parts (place pages)" next to the original parts frame:
`WF/Place page` (text properties: Name, Meta, Why I saved it, My visits, Guessed note, Back
label; exposed mood chips; Third mood on/off), `WF/Edit moods sheet`, `WF/Log screen (live)`,
`WF/Mood toggle` (Guessed / Kept / Off), `WF/Add button` (+ Add / Added), `WF/Visit (logged
today)` (the GB-1 row for the visit just logged). The map's parts are in "Wireframe parts (find
map)": `WF/Map pin`, `WF/Map pin (selected)` (bigger, ringed centre), `WF/Map preview card`,
the map top and `WF/Find list top` (both carry `WF/Find chip bar`: Mood ▾, Cuisine ▾, Open now,
Not been yet; plus `WF/Find distance chip`, Distance ▾, beside the List / Map toggle). The
filter state is the "Find filters" variable collection.

**Place pages and the lists they're on** (all facts from `discovery/saved-places.csv`):

| Place | Opens from | On lists |
|---|---|---|
| Asa Ramen | FIND-1, search, FIND-2 Cozy, LOG-1, GB-2 "Go again" | none (suggested on Edit list sheets) |
| Holy Taco | FIND-1, Instagram Food, GB-2 "Go again" | Instagram Food |
| Communal, Guayoyo Cafe, Urban Kitchen | FIND-2 Cozy, Instagram Food | Instagram Food |
| Màstra Italian Bakery Bistro | FIND-2 Cozy, Future Date Restaurants | Future Date Restaurants (and Instagram Food, not shown) |
| Meráki Greek Grill, Budda's Bakery & Breakfast | Instagram Food, search "r"/"ra" (Meráki) | Instagram Food |
| Braza Grill, Caffé Molise, The Engine Room Pub & Bistro, Salt & Olive, La Casa Del Tamal | Date Night in SLC (Braza also from search "ra") | Date Night in SLC |
| The Red Llama, Rosario's Peruvian Restaurant | Peruvian list, "Show them anyway" | Peruvian |
| Rouser | Instagram Dates | Instagram Dates |
| Caputo's Market & Deli | GB-2 "Go again" | Instagram Food (not shown) |
| Hide & Seek | SH-1 "Open in app", Edit list suggestions | Instagram Food (not shown) |
| Carnitas el 7 Machos | search "r", Instagram Food suggestion | none |
| Mensho Ramen, Koyote | search "ram"/"ramen" | Instagram Food (not shown) |
| Stone Drug, Rowley's Red Barn, The Pub Spirits + Craft Kitchen, Olé Churros | Road trip eats (new list) | Instagram Food (not shown); Road trip eats once added |

**What's live, and how it's faked:**

- **Typing.** Figma can't take text input, so tapping the keyboard (or the field, in sheets)
  steps through pre-typed states, a few letters at a time; results narrow at each step.
  FIND-1 types "ramen" (4 taps), LOG-1 types "asa" (3), new list types "Road trip eats" (2),
  Edit list renames in 2 taps, ON-4 Pick another types "dominican" (2), dish names in LOG-3 (2).
  Each is a set of boolean variables; opening the screen resets it.
- **Log screen.** One LOG-2 for every place. Each way in ("Log a visit" on any place page,
  "Yes, log it", a LOG-1 row, "Edit this visit") sets the place, its guessed moods, two
  believable dishes, a note and where to return. Rating dots fill on tap and the label updates
  ("4 of 5 · Really good"). Save stays off ("Rate it to save") until there's a rating. Mood
  chips toggle Guessed → Kept → Off. "+ Add a dish" opens the LOG-3 sheet: tap the name to type
  it, optionally pick Skip it / Fine / Loved (worst to best, left to right; tap the picked one
  again to clear it), Done, and the
  dish shows on LOG-2. There's no default verdict: a dish with none shows just its name on LOG-2,
  the GB-1 "Today" row and GB-2. Tap a dish on LOG-2 to edit it: the sheet opens as "Edit dish"
  with the name and verdict filled in; change the verdict, tap the name to retype it (it clears,
  then types again), or "Remove dish" (the row goes and the "+ Add a dish" slot comes back). The
  dish count and the add-dish slot are recomputed on every Done and Remove. The note fills in when tapped.
  LOG-4 shows the place, rating and dish count. "Done" returns to the place page it started
  from (Asa Ramen goes to the "been" page; logs started from "+" go to Find).
- **Lists.** Each list's name, places and count are variables. Edit list: tap the name to
  rename (shows on LIST-1 and LIST-2), Remove / Undo a place, + Add / Added a suggestion; LIST-2
  and the count change at once. New list: type the name, add places, "Save list"; it appears on
  LIST-1 and opens its own LIST-2. Long lists scroll.
- **Log tab.** Every Log tab and "+" opens LOG-1 (location on). Its search bar opens the typing
  search; any result opens the live log for that place. "Search everywhere" types "wayback" and
  finds Wayback Burgers (a real save from the CSV that isn't drawn anywhere else, treated here as
  not yet in my places); tapping it logs it.
- **Onboarding sources.** Each ON-2 row switches on and off (Instagram, Notion and Google Maps on
  by default; Apple Notes, Pinterest and the spreadsheet off). The switch has no text label: dark
  track with the knob on the right is on, light outlined track with the knob on the left is off.
  The whole row is the tap target. The profile's switches are the same.
- **Profile.** The "Me" button pushes PROFILE-1; Back returns. Visits and dishes count up after
  you save a log (3 → 4 visits; 5 → 5, 6 or 7 dishes). Source rows show connected (with place
  count and "last import Nov 2") or not connected; each opens its sheet, where Connect /
  Disconnect flips the row and "Import again" shows "On it. We'll ping you…". Instagram's sheet
  links "Save from Instagram in one tap" to the Instagram post that starts the share flow.
  Preferences toggle (Location, Guessed moods) and switch segments (Miles / Km, Newest / Top
  rated). Two of them change the app: "Guidebook opens on: Top rated" makes the Guidebook tab
  open Top rated, and Location off makes the Log tab open straight into the typing search.
  My moods: "+ Make your own mood" adds "Patio weather" and the row says "1 of your own". Export
  shows a toast (tap to dismiss); "Send feedback" shows a line that it would open mail; Start over
  asks first, with Cancel on top.
- **The visit you log shows up in the Guidebook.** "Save visit" copies the log into its own
  guidebook variables, so a later log doesn't change it until that one is saved. GB-1 then shows a
  "Today" row (place, rating, dish count, dishes with verdicts) and an updated stats line, and
  tapping it opens a GB-2 with the rating, moods, dishes, verdicts and note. "See it in my
  guidebook" lands on GB-1. Top rated places it in the right bucket (5, 4, or 3 or lower).
- **Guidebook filters.** Newest / Top rated swap frames. Cuisine opens a sheet of cuisine rows
  (Japanese, Mexican, Italian); a picked row turns dark with a white bold label and a check icon,
  so it isn't shown by colour alone. Pick any mix and Done shows one filtered GB-1 with visits matching
  any ticked cuisine and a chip ("Mexican · Clear" or "2 cuisines · Clear") that clears them all.
  "Clear all" on the sheet does the same. The visit you logged is included when its place is
  Japanese (Asa Ramen, Mensho Ramen, Koyote), Mexican (Holy Taco, Carnitas el 7 Machos, La Casa
  Del Tamal) or Italian (Caputo's, Caffé Molise, Salt & Olive, Màstra).
- **Find filters** run on variables (collection "Find filters"). Mood ▾ and Cuisine ▾ open
  sheets where you pick one or more; Open now (hours guessed from Google, at 9:41 AM) and Not
  been yet (hides Asa Ramen, Holy Taco, Caputo's) are toggles; Distance ▾ picks Any, under 5,
  under 15 or under 30 mi. A chip is filled when on and its label shows the pick ("Quick bite",
  "2 moods"); each sheet has Clear. **All filters combine**, on the map and on the results list,
  which share one chip bar, so switching List / Map keeps them. Pins and rows hide when they
  don't match, and the count updates ("3 of 21 places"). When nothing matches, both show
  "Nothing matches. Loosen a filter?" with Clear filters. Tapping a pin shows its preview; the
  card opens the place. "+" opens the Utah County close-up (same filters); "−" the clusters;
  a cluster zooms back in; the Park City bubble opens Park City (4 places, previews say "Not in
  the prototype yet"). FIND-1's mood, cuisine and distance chips start a fresh filter and open
  the list ("Near me" = under 5 mi, "Under 15 min" = under 15 mi). Cuisines are grouped from the
  CSV into 8: Japanese, Mexican, Italian, American, Latin American, Greek, Hawaiian, Bakery.
  Checked by replaying the stored logic: no filters 21; Quick bite + Mexican = Carnitas, Holy
  Taco; + Not been yet = Carnitas; + Open now = nothing (Carnitas is closed at 9:41); Cozy + Open
  now = Màstra, Urban Kitchen, Guayoyo; Under 5 mi + Not been yet = Carnitas, Meráki, Communal.
- **Sheets** are full-screen overlays with a dimmed backdrop that closes on tap (the Plugin API
  can't set an overlay to bottom-aligned, so the sheet is drawn at the bottom of a full frame).
  Only the dimmed area closes a sheet: each sheet's panel has a harmless tap of its own (it sets
  the unused `proto/noop` variable), so tapping a heading, the handle, empty space or
  "+ Add a photo" inside a sheet does nothing instead of falling through and closing it.

**Starting points (Present mode):**

Prototype link (submitted for MSB 341 peer-test pairing, 2026-11-30): https://www.figma.com/proto/ErSgLV2wOBzkWg3BxV3HuG/?node-id=15-38&starting-point-node-id=15%3A38

- **Full app:** starts at ON-1, goes through onboarding to FIND-1, then anywhere through the tab bar.
- **Log from +:** LOG-1 (location on) → LOG-2 → LOG-4.
- **Log from a place:** FIND-3 → LOG-2 → LOG-4.
- **Save from Instagram:** the Instagram post → SH-1 → back in Instagram.

**Prototype shortcuts, so a peer isn't surprised:**

- ON-3 advances when you tap anywhere; the real screen counts up by itself.
- Typing is tapping: each tap on the keyboard or field adds the next few letters of a fixed
  query. A peer can't type their own words.
- Variables persist for the whole Present session. Restarting the prototype resets them (lists
  back to their imported state, "Road trip eats" gone).
- Instagram Food shows its 6 nearest places of 90; the count is real, the rest aren't drawn.
- Only Asa Ramen, Holy Taco and Caputo's have a "been" place page. A place you log gets the
  "Today" row and its GB-2, but its place page still says "Not been yet".
- Only the latest log shows in the Guidebook; logging twice replaces the "Today" row. Logging
  Asa Ramen shows it twice (Today and the drawn Nov 27 visit).
- The "Today" GB-2 shows the moods as the app guessed them; keeping or dropping a mood on the log
  screen isn't carried over (those toggles have no variables behind them).
- The cuisine sheet only offers the three cuisines of the drawn visits. A logged visit at, say, a
  Peruvian or Thai place can't be filtered for, and it's hidden while a filter is on.
- The filtered GB-1's top line doesn't count visits ("Visits matching any cuisine you picked").
- "Search everywhere" always finds Wayback Burgers, whatever was typed before.
- ON-2's switches don't change ON-3, which always shows Notion, Instagram and Google Maps.
- "Paste a link" wasn't added to ON-2: it isn't an on/off source, so it would belong on its own
  screen or in the Save from Instagram flow.
- Each log offers two dish slots; after two, "+ Add a dish" disappears (remove one to get it
  back). Each slot has one fixed name per place, so "retyping" types the same name again.
- Edits in the dish sheet apply as you tap, so closing it by tapping the backdrop keeps them; there's
  no Cancel.
- "Edit this visit" opens the live log filled in for every visit. For the visit you just logged,
  saving again updates its "Today" row and GB-2. For the three drawn visits (Asa Ramen Nov 27,
  Holy Taco, Caputo's), the edit works on the log screen, but saving creates a new "Today" visit;
  their drawn GB-1 rows and GB-2 pages don't change.
- Prototype conditionals in Figma only keep if/else, so every multi-way choice (typing steps,
  LOG-4 "Done", list counts, cuisine filters, Save) is a run of single "if" checks. Worth knowing
  before editing those taps by hand.
- Edit moods sheets show the place's moods all still guessed; tapping chips inside them doesn't
  change anything (the toggles are live on LOG-2 only).
- LIST-1's "5 lists" line doesn't count up when you make a new list.
- The map pins only places with a page in the prototype (21);
  "21 of 21 places" counts those. The zoomed-out view shows the real totals from the CSV
  (95 of 106 in Utah; 11 off the map). Four places with pages sit off the map (The Pub in Cedar
  City, The Red Llama and Rosario's in Colorado, Olé Churros in Las Vegas). Pin positions are
  approximate and downtown SLC is spread out so its pins can be tapped. Tapping a low pin shifts
  the map up, but you can't drag or pinch.
- Map filters: opening hours are made up and "now" is always 9:41 AM. The cluster view and Park
  City ignore filters. FIND-1 itself doesn't filter, and its Map toggle clears filters. Tapping a
  second pin while a preview is open closes the first, so it takes a second tap. Filters last for
  the whole Present session. Peruvian (both places in Colorado) isn't one of the map's cuisines.
- Not wired: Directions, "Change" (date), photos, "Add to a list" and "Add a note" on SH-1,
  FIND-1's cuisines, "Near me". The FIND-3 location switch (Holy Taco) and closed-place
  states aren't drawn. The map has no location-off, Peruvian, several-locations, closed-place or
  "been" preview states.
- The Edit moods sheet for Asa Ramen is the original (kept and guessed mixed); the others are
  fresh (all guessed).
- Profile: the stats only count up for the latest log (always "4 visits"); places saved (106) and
  cities (2) never change. Profile sources are separate from ON-2's switches, and Disconnect
  doesn't remove that source's places. Distance (miles/km) and Guessed moods switch but change
  nothing else. "Make your own mood" always adds "Patio weather" (no typing). Export, "Yes,
  delete everything" and "Send feedback" only show a response; nothing is exported, deleted or
  sent. PROFILE-1 has no tab bar (it's a pushed screen; Back is the way out). The "Me" button
  isn't on GB-2, FIND-2/3 or the list screens.
- The Log lane's static LOG-3 sheet and "LOG-2 with gyoza" are kept for reference but are out of
  the click path.

**Content:** restaurant names, locations and saved notes come from `discovery/saved-places.md`.
Invented for the wireframes: the dishes (tonkotsu ramen, gyoza, al pastor tacos, Italian sub,
cannoli, plus two suggested dishes and a note per place on the live log screen), the visit dates
and ratings, the distances (measured from Orem), the guessed moods, the renamed list names, and
the "Road trip eats" list (its four places are real saves on I-15 south).
