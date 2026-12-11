# Revision 1: three fixes from peer test 002

**Date:** 2026-12-10. **Source:** `design/usability-tests/002-second-peer-test.md` (one tester,
unscripted, Demo, from scratch). Test 001's feedback isn't back yet. **Build:** applied as code in
`prototypes/sprint-3-make/`, in the order below, one commit per fix (R1, R2, R3). **Ships as:**
Vercel redeploy, tag `prototype-deploy-2`.

## R0: house rule 14 gets a dated exception

The prototype README's house rule 14 says Demo stays exactly as tested. A revision round from
tester feedback is the reason to change Demo, so add one dated line under it: "2026-12-10:
revision 1 (R1 to R3, `design/mockups/sprint-3/revision-1.md`) changes Demo on purpose, from
peer test 002. Demo checks that R1 to R3 change are updated in that file, not kept." Every
other Demo check must keep passing.

## R1: make the map easy to find (both modes)

**Finding:** the tester asked for "a built-in Google Maps" with distances (3:22). Find already has
one behind a small List / Map switch, and they never found it.

**Change:**

- On Find's home (the screen with search, moods and cuisines, before any filter), add a **map
  card** high on the screen, above the cuisines: a small static preview (the drawn map in Demo,
  or a simple pin-pattern illustration; no live tiles needed) with "Your places on a map" and the
  count ("105 places, nearest 0.4 mi"). Tapping it opens the map view with no filter (every
  place).
- Make the List / Map switch on results and on Find's map easier to see: full labels, icon and
  text, and at least 44 px tall. Keep the current behaviour.
- With no places at all (from scratch), the card isn't shown (R3 handles the empty screen).

**Done looks like:**

- [ ] From Find's home, the map is one tap away, and the card is visible without scrolling on a
      390 x 844 phone screen.
- [ ] Tapping the card opens the map with every place (Demo: drawn map; Real: street map), and
      Back returns to Find's home.
- [ ] The List / Map switch is at least 44 px tall in both places, and still flips views.
- [ ] Nothing else on Find moves out of reach (moods, cuisines and search still work).

## R2: the import stops claiming what didn't happen (onboarding, Profile; both modes)

**Finding:** after "Start from scratch", Profile said Instagram was connected. The tester doubted
the whole import, and asked why they'd connect Instagram or Notion at all (3:44 to 4:48). Cause:
`data/places.json` hard-codes Instagram, Notion and Google Maps as `connected: true`.

**Change:**

- **Connected means picked.** "Bring my saves in" → the sources ticked on "Where do your saves
  live?" become connected (with "last import" today's date in Real, "Nov 2" in Demo); the rest
  aren't. "Start from scratch" → nothing connected. Real mode's "Start with my places" keeps
  today's behaviour (the 106 pooled places really came from Instagram, Notion and Google Maps).
- **Say what you get.** Under "Where do your saves live?", one line: "We pull in the places,
  sort them by mood and distance, and keep your notes. Nothing's posted anywhere." Each source's
  blurb says what comes in, in the product's voice, e.g. Instagram: "Your saved posts and
  collections become places and lists." Keep the time estimates.
- Profile's source rows read the real state: "Not connected. Tap to hook it up." when not
  picked, and the count only for connected ones.

**Done looks like:**

- [ ] Start from scratch → Profile shows every source as not connected.
- [ ] Bring my saves in, tick only Notion → Profile shows Notion connected, the rest not.
- [ ] The sources screen shows the "what you get" line and the new blurbs; no blurb runs past two
      lines at 390 px wide.
- [ ] Real mode's "Start with my places" still shows Instagram, Notion and Google Maps connected.
- [ ] Reset demo restores the onboarding state (nothing connected until picked).

## R3: an empty app can add a real restaurant (both modes)

**Finding:** from scratch, "Add a place" is a bare name field, so the tester concluded they'd
have to make every place by hand, and asked to search Google Maps instead (1:31, 2:59).

**Change:**

- Find's empty "Add a place" sheet becomes a **search**: type a name, it looks the place up with
  the existing `lookUpPlace` (`src/store/linkMatch.ts`, OpenStreetMap; it throttles to one call a
  second, so debounce typing about 500 ms and call on pause or on "Search"). Up to 5 rows (name,
  street, city). Picking one adds the place with its name, address, city, lat/lng and cuisine.
  "None of these" (and any lookup error) falls back to today's add-by-name.
- The same search is reachable when places exist: Find's "Search everywhere" row and the list's
  "Add a place" (`ListsScreen.tsx`) offer "Find a new place" when the typed name isn't saved.
  Adding from a list puts the new place on that list.
- Show it's working: a spinner while looking up, "Nothing by that name nearby. Add it anyway?"
  when there are no results, "Can't reach the map service. Add it by name?" on an error.
- In Demo, distances for a looked-up place come from the fixed south Orem origin, like Save from
  a link already does (`demoMiles`). Reuse its helpers rather than copying them.

**Done looks like:**

- [ ] From scratch, Add a place → type "del taco orem" → real results with addresses → pick one →
      it's on Find with its city and a distance, and opens a place page with Directions.
- [ ] With places saved, a list's Add a place can find and add a restaurant that isn't saved yet,
      and it lands on that list.
- [ ] Offline (or a failed lookup), the sheet offers add-by-name and doesn't hang.
- [ ] Typing quickly doesn't fire a lookup per key (at most one a second, per Nominatim's rules).

## For every fix

- `npx tsc --noEmit -p .` and `npx vite build` pass after each commit.
- No new dependency. Copy follows the voice in the root `CLAUDE.md` (playful, never in the way).
- Real icons (lucide-react), no emoji. Every button that changes data gives feedback.
- The cockpit checks each fix on screen in Chrome, in Demo and Real, after the agent hands back,
  then redeploys and tags `prototype-deploy-2`, and adds "What changed" to test 002's write-up.

## Not in this round

- A skippable tour or a home page (one tester; they also called Find "basically the home page").
  Wait for test 001.
- Friends; import cost per user (`decisions/003`).

---

## R4: Search everywhere works the same in every place search (both modes)

**Added 2026-12-10, after R1 to R3 shipped.** The builder's call: the real-restaurant lookup from
R3 has to be available everywhere the app searches for a place, not just in three spots.

**Today:** Find's "Search everywhere" opens an in-between screen, and the lookup is one more tap
away. The Log tab's "Search everywhere" only offers "Add as my own spot". Onboarding's "Pick
another place" (the fuzzy checks) and the Instagram share demo's "Pick another place" search saved
places only.

**One pattern, everywhere:** every place search lists saved matches first. Under them, whenever
there's typed text, comes the same **Search everywhere** row (Search icon, "Search everywhere",
small line "Look up "<text>" on the map"). It's also shown when there are no saved matches. Tapping
it opens `FindNewPlace` titled "Find a new place", **prefilled with the typed text, with the
lookup already running** (no extra tap). Results, "Already in your places", "None of these" (add
by name), the no-results and can't-reach states, and the throttle all stay as R3 built them.
Picking a result then carries on where the search started:

| Where | Picking a new place | Picking one that's already saved |
|---|---|---|
| Find search (list and map) | Adds it, opens its place page | Opens its place page |
| Find, empty app | As R3 | As R3 |
| Log tab, "Where were you?" | Adds it, goes straight to the log screen (LOG-2) for it | Goes to LOG-2 for it |
| A list's Edit sheet | As R3 (adds it to that list) | As R3 |
| Onboarding, "Pick another place" | Adds it and counts this check as matched to it; the check moves on | Matches the check to it |
| Share demo, "Pick another place" | Adds it and makes it the slip's place | Makes it the slip's place |

- Find's in-between "Not in your places yet" screen goes. Its "Add as my own spot" lives on in
  the sheet's "None of these". Same for the Log tab's own-spot screen.
- Save from a link keeps its own lookup (it already has one). Its row wording doesn't change.
- Any other place search found while doing this gets the same row. List them in the hand-back.

**Done looks like:**

- [ ] In each of the five searches above, typing a name that isn't saved shows the Search
      everywhere row, and one tap shows real results with no second tap.
- [ ] Each "Picking" cell in the table does what it says, in Demo and Real.
- [ ] The row looks and reads the same everywhere, and opens the same sheet.
- [ ] No search ends in a dead end: with no results or no connection, "add by name" is offered.
- [ ] R1 to R3's checks still pass, and Demo checks that R4 doesn't touch still pass.

---

## R5: search finds restaurants, as you type, nearest first (both modes)

**Added 2026-12-10.** The builder's call, after trying R4: typing a town name opened a
"restaurant" page named after the town, and any other address on the map (stores, schools,
airports) could be saved as a restaurant.

**Provider.** Nominatim's usage policy forbids search-as-you-type, so typing moves to **Photon**
(`photon.komoot.io`, the same OpenStreetMap data, built for typeahead). Checked 2026-12-10:
"del ta" near Orem returned Del Taco in Orem, Springville and American Fork, food places only.
Photon is good enough for the prototype; the builder wants to look at search providers in more
depth later, as part of the stack decision (`decisions/003`).

**What changes, in `lookUpPlace` and the shared `SearchEverywhere` row, so all five searches
from R4 get it:**

1. **Restaurants only.** Results are limited to OpenStreetMap's food places: `amenity` =
   restaurant, fast_food, cafe, bar, pub, ice_cream, food_court (Photon `osm_tag` filters, and
   the same check on anything else that comes back). Stores, schools, airports, offices, roads
   and addresses never show.
2. **A town, city, county or state gives restaurants there.** When the typed text matches a
   place's name (Photon, `layer` = city, county, state), the app runs **one** Nominatim search
   for "restaurants in <Town>, <State>" (limit 40; one call when typing pauses, never one per
   keystroke, keeping the 1-a-second throttle) and filters it the same way. The results header
   says so, for example "Restaurants in Provo". A name that's both a restaurant and a town shows
   name matches first.
3. **As you type.** Under the saved matches, up to 5 live results appear about 300 ms after
   typing stops, with a quiet "Looking…" while they load. Stale answers are dropped (only the
   latest text's results show). Picking a live result does exactly what picking it in the sheet
   does today (the R4 table). A "See all" line opens the `FindNewPlace` sheet with every result.
   The sheet uses the same search as you type.
4. **Nearest first.** Every result list is sorted by straight-line distance from `here` (Real:
   the phone's position when Location is on; otherwise and in Demo: `data.origin`, south Orem),
   and Photon gets `lat`/`lon` as a bias. Each result shows its miles, the same way places do.
5. **Failures.** Slow (over 10 s) or unreachable services fall back to what happens today:
   "Add it by name" stays offered, no dead ends.
   *Added after deploy-4:* when Photon can't be reached, name search falls back to one
   throttled Nominatim search (near `here` first, food places only). Town results wait for
   Photon. Photon was down on 2026-12-10.

**Done looks like:**

- [ ] Typing "provo" shows restaurants in Provo (not a place called Provo), nearest first.
      "utah" shows restaurants in Utah, nearest first.
- [ ] Typing "del ta" shows Del Taco locations before "del ta" is finished; the closest Orem one
      is first in Demo.
- [ ] Typing the name of a store, school or airport (e.g. "walmart", "orem high",
      "provo airport") shows no results from the map, only "Add it by name".
- [ ] Results appear without tapping "Search everywhere", in all five R4 searches, and picking
      one does what the R4 table says.
- [ ] Fast typing never shows an older query's results, and never sends more than one
      Nominatim call a second.
- [ ] R1 to R4's checks still pass.
