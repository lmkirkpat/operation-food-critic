# Figma Make build kit: Operation Food Critic

Staged prompts for a coded, working prototype in Figma Make. Paste them **one at a time, in
order**, and run each prompt's "Check it" before you send the next. Spec: `../flow-map.md`.
Data: `places.json` (all 106 places), or `places-slim.json` (the 25 places that have a page in
the Figma prototype) if the full file won't go in.

| Step | What it builds |
|---|---|
| 1 | Shell, look, tab bar, data store, house rules |
| 2 | Load the real data (no prompt, just a paste), then a one-line check |
| 3 | Find: search, results, filters, place page |
| 4 | Find map |
| 5 | Log a visit |
| 6 | Guidebook |
| 7 | Lists |
| 8 | Onboarding and Profile |
| 9 | Save from Instagram |
| End | Fix-up prompts, and publishing for the peer test |

**How it differs from the Figma prototype, on purpose:** real typing everywhere, unlimited
dishes, filters over all 106 places (so counts are higher than Figma's "21 of 21"), every
log really lands in the Guidebook and on the place page, and edits update the same visit.
Hide & Seek starts unsaved, so Find says "105 places" until the Instagram share saves it. Search
everywhere offers "Add as my own spot" instead of always finding Wayback Burgers, because
Wayback is one of your real saves.

---

## Prompt 1: foundation

```
Build a mobile web app in React + TypeScript called "Operation Food Critic": my personal app for pooling restaurants I've saved to try, finding one for my mood, logging visits dish by dish, and keeping a guidebook of where I've been. This step is only the shell, look, data store and house rules; later messages add screens one at a time.

FRAME: a centred 393×852 phone frame (rounded corners, status bar reading 9:41) on a light grey page. Under 500px wide, drop the frame and fill the viewport. Content scrolls inside; the tab bar and bottom action buttons stay pinned.

LOOK (greyscale low-fi, close to my wireframes): white background; text #1A1A1A, secondary #6B6B6B; cards #F2F2F2, radius 14; chips are pills with a 1px #8A8A8A outline; primary buttons full width, 52px, #1A1A1A, bold white label, radius 14; secondary buttons white with a 1px dark outline. Inter or system font. Titles 28px bold. Section labels 11px grey caps. Greys only. Icons from lucide-react, never emoji.

NAVIGATION: bottom tabs Find (Search icon), Lists (List), Log (Plus in a dark circle, centre), Guidebook (BookOpen); active tab dark and bold. A round 36px "Me" button top right on Find and Guidebook pushes a Profile placeholder with Back. Use a state-based screen stack so Back returns where you came from.

DATA: create src/data/places.json with exactly the stub at the end; I'll replace it with the real file next. Build an in-memory store (React context + useReducer; no backend, no localStorage) seeded from it: places (skip any with share: 1 for now), lists, visits, each place's kept moods, find filters, the log draft. Helpers: distanceLabel(mi) ("0.4 mi", "42 mi", "—" if null); isOpenNow(place) against the fixed clock data.now.time (9:41 AM), where hours = [open, close] in decimal 24h, close may exceed 24, null = unknown; placeById; visitsForPlace. place.lists holds ids from data.lists. Optional fields: locs, status (closed | moved | popup), fig, share.

HOUSE RULES (apply to every screen, now and in every later step):
1. Picks are shown by a fill: picked = dark fill, bold white label, small Check icon. Never checkboxes, never radio buttons. Single choices use the same filled row.
2. Bottom sheets slide up over a dimmed backdrop and close ONLY when the backdrop or a button is tapped. Taps inside the panel never close it.
3. Switches have no On/Off text. On = dark track, knob right. Off = light track with a dark outline, knob left. The whole row toggles.
4. Whole rows, cards and bars are the tap target, never just their label. At least 44px tall.
5. Every button that changes something shows the press (scale 0.97) and, if it takes time, a spinner in place of its label at a fixed width, disabled while working (fake it with 600ms).
6. Moods are guessed by the app. A guessed mood chip has a Sparkles icon and a dashed outline until kept or changed; kept moods are solid. Never colour alone.
7. Dish verdicts are Skip it · Fine · Loved, in that order. No default verdict: an untagged dish shows only its name. Tapping the picked verdict again clears it.
8. Respect prefers-reduced-motion: swap slides and bounces for fades.
9. Copy is playful, confident, a little cheeky, never in the way. Example: "Saved. Future you says thanks."
10. Invented people only. Never real names, emails or phone numbers.

For now each tab shows its title and "Coming right up." Find's title is "What do I feel like?" with a search field reading "Search my N places" (N from the store).

STUB for src/data/places.json:
{"now":{"time":9.683,"label":"9:41 AM"},"origin":{"label":"You (south Orem)","lat":40.279,"lng":-111.692},"moods":["Cozy","Quick bite","Date night","Late night","Brunch","Sweet tooth","Treat myself","Group dinner","Solo"],"cuisineGroups":["Japanese"],"lists":[{"id":"ig-food","name":"Instagram Food","from":"Instagram"}],"ratingLabels":["","Not again","Meh","Solid","Really good","Obsessed"],"verdicts":[{"id":"skip","label":"Skip it"},{"id":"fine","label":"Fine"},{"id":"loved","label":"Loved"}],"places":[{"id":"asa-ramen","name":"Asa Ramen","cuisine":"Japanese · Ramen","groups":["Japanese"],"city":"Orem, UT","address":"1120 S State St, Orem, UT 84057","src":["Notion"],"from":"Notion","lists":[],"note":"No reservations; Google waitlist.","google":4.6,"lat":40.277,"lng":-111.6955,"mi":1.2,"moods":["Cozy","Quick bite","Late night"],"hours":[11,21],"fig":1}],"visits":[]}
```

**Check it:**
- The app sits in a phone frame with four tabs; the Log tab is a dark circle with a plus.
- Tapping each tab switches screens; the active one goes dark and bold.
- Find reads "Search my 1 places" (the stub); fixing the grammar comes with the real data.
- "Me" opens a Profile placeholder and Back returns to the tab you were on.
- No emoji anywhere; icons are line icons.

---

## Step 2: load the real data

Don't ask Make to retype the data: a model re-typing 50 KB tends to drop or change rows. Use
the first of these that works:

1. **Code view (best).** In Make, open the code view, open `src/data/places.json`, select
   everything, and paste the whole of `places.json` over it. Save.
2. **Attach the file**, if Make offers file attachments in chat: attach `places.json` with the
   message: "Replace src/data/places.json with this attached file, byte for byte. Don't retype,
   reformat or shorten it."
3. **Chat paste, slim file.** Send "Replace src/data/places.json with exactly this JSON. Don't
   change a character:" followed by the whole of `places-slim.json` (25 places, about 17 KB).

Then send:

```
The real data is in src/data/places.json. Don't edit that file. Make sure the store reads every top-level key (now, origin, moods, quickMoods, cuisineGroups, quickCuisines, lists, sources, ratingLabels, verdicts, recentlySaved, logGuess, fuzzyChecks, shareDemo, map, places, visits) and that nothing crashes on null city, lat, lng, mi, hours or google (Uncle Boggy's is a pop-up with no address). Fix the count wording: "Search my 105 places", singular when 1.
```

**Check it:**
- Find reads "Search my 105 places" (full file) or "Search my 24 places" (slim). Hide & Seek is
  held back for the Instagram demo.
- Nothing on screen shows "undefined", "NaN" or an empty card.

---

## Prompt 3: Find, search and filters

```
Step 3: Find. Keep the shell, store, tab bar and house rules exactly as they are; only add Find screens.

FIND HOME: title "What do I feel like?", Me button, search field, then a List | Map segmented control (Map opens Results in map mode; the map itself comes next step, so show "Map coming next" for now). Quick starts below: MOODS (data.quickMoods chips) with a line "Moods are guessed by the app. Fix them on any place." led by a Sparkles icon; CUISINE (data.quickCuisines); DISTANCE (Near me = under 5 mi, Under 15 min = under 15 mi). Tapping a quick chip clears all filters, sets that one and opens Results. RECENTLY SAVED: cards for data.recentlySaved.

SEARCH (real typing): filters live as I type, ignoring case and accents, on name, cuisine, city and note. "ramen" finds Asa Ramen, Mensho Ramen and Koyote; "meraki" finds Meráki. Results replace the home content; a row opens the place. Last row: "Search everywhere". Tap it: "Not in your places yet." and a button 'Add "<typed>" as my own spot', which adds a place with that name, city "Somewhere", no moods, and opens it. Clearing the field brings the home back.

RESULTS: sticky header with Back, "Results", List | Map, and ONE chip bar: Mood ▾, Cuisine ▾, Open now, Not been yet, Distance ▾. The chip bar scrolls sideways with 10px top and bottom padding so no chip is ever clipped. An active chip is filled and names the pick ("Quick bite", "2 moods", "Under 15 mi").
- Mood ▾ sheet: all 9 moods as full-width rows with counts; pick several; Clear and Done.
- Cuisine ▾ sheet: data.cuisineGroups rows with counts; pick several; Clear and Done.
- Distance ▾ sheet: Any, Under 5 mi, Under 15 mi, Under 30 mi; one choice; closes on pick.
- Open now and Not been yet are toggle chips.
Filters combine: AND across kinds, OR within a kind. Open now uses isOpenNow. Not been yet hides places with a visit. Keep filter state in the store so List and Map share it.
List: "12 of 105 places, nearest first", rows by mi (nulls last): name; cuisine · city · distance; the note on one line; a "Been" tag if visited; closed places greyed with "Temporarily closed".
Nothing matches: "Nothing matches. Loosen a filter?" and a "Clear filters" button.

PLACE: Back, name, cuisine · city · distance, "Open now · until 9 PM" or "Closed now · opens 11 AM", "N locations" if locs. MOODS: chips per house rule 6, plus "Edit moods", a sheet with this place's moods on top (tap to keep or remove), the other moods below to add, Done. Editing confirms a mood, so it loses the guessed mark everywhere. WHY I SAVED IT: note, then "From " + from. ON LISTS: names. MY VISITS: date, "4 of 5", dishes, or "Not been yet." Buttons: Directions (toast "Would open Maps."), Add to list (sheet of lists as filled-when-on rows; toggling updates the place's lists), and Log a visit (primary; next steps wire it, for now a toast "Logging lands next.").
```

**Check it:**
- Type "ram" in search: Asa Ramen, Mensho Ramen and Koyote appear as you type.
- Quick bite, then Cuisine ▾ Mexican, then Not been yet: Holy Taco drops out, Carnitas stays.
- Add Open now: Carnitas goes too (it opens at 10). Clear filters brings everything back.
- Open Asa Ramen, Edit moods, keep Cozy: its dashed outline and sparkle go solid.
- Tap a heading inside any sheet: the sheet stays open. Tap the dimmed backdrop: it closes.

---

## Prompt 4: Find map

```
Step 4: the Find map. Keep everything from earlier steps. The map is the Map side of Results, under the SAME chip bar and filters, and List | Map switches keep every filter.

Draw the map as an SVG, no tiles and no network. Use data.map: start on data.map.default. Each view is a box (n, w, s, e). Project with x = (lng - w) / (e - w) × width and y = (n - lat) / (n - s) × height, so north is up. Draw a light grey background, the roads in data.map.roads as mid-grey polylines (I-15 thicker), Utah Lake as a soft grey ellipse (rLat, rLng), and data.map.labels as small grey text.

PINS: every filtered place whose lat/lng falls inside the view is a dark MapPin icon with a 44px tap area. In the Wasatch Front view, pins closer than 24px merge into a dark circle showing the count; tapping one switches to the view that fits it (Downtown Salt Lake or Utah County). Places outside the view (Colorado, Nevada, Cedar City, the pop-up) aren't drawn; a pill at the bottom says "11 off the map" (live count) and opens a sheet listing them as place rows.

CONTROLS: a count pill top left, "N of M on the map" (N = filtered places in view, M = all places with coordinates in the Wasatch Front box); "+" and "−" buttons on the right step through the views Downtown Salt Lake, Utah County and Wasatch Front; a recentre button (LocateFixed icon) returns to the default; a "You" dot at data.origin.

PREVIEW: tapping a pin enlarges it (ringed) and slides up a card: name, cuisine · distance, the note, two mood chips (guessed style), and an "Open" button to the place. Tapping the map background or another pin swaps or closes it in one tap. If the pin is low on the screen, show the card at the top instead so it never covers the pin.

When filters leave nothing on the map, show the same "Nothing matches. Loosen a filter?" card with Clear filters over the map.

Optional, only if I ask later: a real tile map (Leaflet with OpenStreetMap tiles). It needs network access, so keep the SVG map as the default.
```

**Check it:**
- Map shows pins along I-15 with Utah Lake; Salt Lake is a numbered cluster in the wide view.
- Tap the cluster: it zooms to Downtown Salt Lake and the pins separate.
- Set Mood ▾ Cozy and Open now on the map, flip to List and back: same filters, same count.
- Tap a pin, then Open: the place page opens.
- "11 off the map" lists The Red Llama, Rosario's, Olé Churros, The Pub and the others.

---

## Prompt 5: Log a visit

```
Step 5: logging. Keep everything from earlier steps. One log screen; two ways in.

CONFIRM OR SEARCH: the Log tab opens "You're at Asa Ramen?" (data.logGuess) with the place's cuisine and distance, a big "Yes, log it" and a "Not here" button. Under them a full-width bar "Somewhere else? Search my places" (Search icon) and NEARBY rows for data.logGuess.nearby. Not here or the bar switches to search: the field focused, typing filters saved places live, then a "Search everywhere" row that offers 'Add "<typed>" as my own spot' (as on Find). Picking any place goes straight to the log screen. Cancel returns to the previous tab. If the Location preference is off (Profile, later), open straight in search.

LOG SCREEN: header with the place name and a small "Change" link back to search. If the place has visits: "Last time: 4 of 5, loved the tonkotsu ramen" (latest rating and its first loved dish, lowercased; leave the dish part off if none was loved).
- RATING: five large square buttons 1 to 5 in a row; tapping fills up to that number; the label reads "4 of 5 · Really good" from data.ratingLabels. A small bounce on tap (reduced motion: none).
- DATE: "Today" row; Change opens a native date input.
- MOODS: the place's moods; tapping a chip cycles Guessed → Kept → Off.
- DISHES: the list, then "+ Add a dish", which opens a sheet: name field (focused), the three verdict buttons Skip it · Fine · Loved (house rule 7), "Add a photo" (toast "Photos come with the real app."), and "Add another" (saves it, clears the sheet) or "Done". Tap a dish to edit it in the same sheet, titled "Edit dish", with "Remove dish". No limit on dishes.
- NOTE: a multi-line field, placeholder "What do you want to remember?"
- SAVE pinned at the bottom: disabled with the label "Rate it to save" until there's a rating, then "Save visit"; on tap, spinner (house rule 5), then the Logged screen.
- Cancel with anything entered asks in a sheet "Keep this draft?" with "Keep it" and "Toss it". A kept draft comes back next time as "Picking up where you left off at Asa Ramen".

LOGGED: "Saved. Future you says thanks." with a quick burst of grey dots (reduced motion: a fade), a card with the place, rating and dish count, "See it in my guidebook" and "Done" (back to where the log started: the place page, or Find).

SAVING writes a visit {id, placeId, date, rating, dishes [{name, verdict|null}], note} to the top of the store's visits. Kept and Off moods update that place's moods everywhere. The place page now shows the visit under MY VISITS and a "Been" tag in lists. Wire "Log a visit" on the place page to open this log screen for that place.
```

**Check it:**
- Log tab, "Yes, log it": the log screen for Asa Ramen shows "Last time: 4 of 5, loved the
  tonkotsu ramen".
- Save reads "Rate it to save" and can't be tapped; tap 4 and it becomes "Save visit".
- Add "Gyoza" with Fine, then tap Fine again: the verdict clears and the row shows just "Gyoza".
- Tap the sheet's title while adding a dish: the sheet stays open.
- Save, then Done: Asa Ramen's page lists today's visit at the top of MY VISITS.

---

## Prompt 6: Guidebook

```
Step 6: the Guidebook tab. Keep everything from earlier steps. It reads the store's visits, so logs from step 5 appear here at once.

GUIDEBOOK: title "Guidebook", Me button. A stats line computed live: "3 visits · 5 dishes · 2 cities" (cities = distinct place cities). A segmented Newest | Top rated, and a "Cuisine ▾" chip.
- Newest: month headers ("NOVEMBER"), then a card per visit: place name, "4 of 5", "Thu Nov 27 · Orem", and dish chips like "Tonkotsu ramen · loved". An untagged dish shows only its name. A visit logged today is labelled "Today".
- Top rated: sections "5 of 5", "4 of 5", "3 or lower", newest first within each.
- Cuisine ▾ opens a sheet listing only the cuisine groups of places I've visited, as rows with counts; pick several (filled rows, house rule 1); Done and "Clear all". While on, the chip reads "Mexican · Clear" or "2 cuisines · Clear" and tapping its Clear part clears it. The stats line counts only the matching visits.
- Empty (no visits): "No visits yet. Your first one goes here." with a "Log a visit" button to the Log tab.
- Exactly one visit: a warm line under it, "One down. Plenty to go."

VISIT: Back, place name, "Thu Nov 27, 2026 · Orem", the rating as five read-only squares with "4 of 5 · Really good", WHAT I ATE (each dish with its verdict word, or just the name), NOTE. If there are no dishes and no note: a dashed card "Add what you ate" that opens the edit. Buttons: "Edit this visit" opens the log screen filled in, its button reads "Save changes", and saving updates THIS visit in place (no duplicate), then returns here; "Go again" opens the place page.

The Profile preference "Guidebook opens on" (Newest or Top rated, built later) sets which view the tab opens on; default Newest.
```

**Check it:**
- With the seeded data: "3 visits · 5 dishes · 2 cities", November then October.
- Log a visit at Holy Taco rated 3: it appears on top as "Today" and the stats go to 4 visits.
- Top rated puts it under "3 or lower".
- Cuisine ▾, pick Mexican and Italian: Holy Taco and Caputo's remain; the chip says
  "2 cuisines · Clear".
- Open a visit, Edit, change the rating, Save changes: the same card updates, no new card.

---

## Prompt 7: Lists

```
Step 7: the Lists tab. Keep everything from earlier steps. A list's places are the places whose lists include its id; keep it that way so every screen agrees.

MY LISTS: title "My lists", a line "5 lists. Most came along with your saves." (live count), then a row per list: name, "90 saved · from Instagram" (live count; "made here" for new ones). Rows open the list. "+ New list" opens a sheet: one name field (focused), "Make it" (press, spinner, done), then the new list opens. No lists at all: "No lists yet. Make one for date nights, road trips, whatever." with "+ New list".

LIST: Back, the name, "5 places", an "Edit" button, and a List | Map control. List view: place rows as on Results (name, cuisine · city · distance, note, Been tag), nearest first; closed places greyed with "Temporarily closed". Map view: reuse the Find map with only this list's places and without the filter chip bar. Empty list: "Nothing on here yet. Add a place." which opens the edit sheet.

EDIT LIST sheet: the name as an editable field (renames live on both screens); ON THIS LIST rows, each with "Remove" (row greys, button becomes "Undo"); ADD PLACES: a search field with real typing over all my places, each result with "+ Add", which turns filled as "Added" (house rule 1). Changes apply at once to counts, the list and each place page's ON LISTS. Done closes. As with every sheet, taps inside the panel never close it.

The place page's "Add to list" sheet uses the same data and offers "+ New list" at the bottom.
```

**Check it:**
- Lists shows Instagram Food 89 (90 after the Instagram demo), Date Night in SLC 5, Peruvian 2,
  Future Date Restaurants 1, Instagram Dates 1.
- "+ New list", type "Road trip eats", Make it: it opens empty with "Nothing on here yet."
- Edit, search "stone", + Add Stone Drug; add Rowley's too: the count says 2 places and My
  lists agrees.
- Rename it in the sheet: the title changes behind the sheet as you type.
- Open Stone Drug: ON LISTS includes Road trip eats.

---

## Prompt 8: Onboarding and Profile

```
Step 8: onboarding and Profile. Keep everything from earlier steps. Starting points: on load, read window.location.hash; #find, #log, #guidebook and #share open there with the seeded store; anything else starts on Welcome.

WELCOME: "Operation Food Critic", "Every place you've saved, finally in one spot.", a line "Instagram saves, Notion lists, Maps pins. We'll round them up so you can find them when you're actually hungry.", "Bring my saves in" and a text button "Start from scratch" (empty store; Find then shows "Nothing here yet." with "Bring saves in" and "Add a place").

PICK SOURCES: "Where do your saves live?" with a row per data.sources (label and blurb) and a switch (house rule 3, whole row toggles), on as in the data. "Pull them in".

PULLING THEM IN: a big counter climbing over about 4 seconds to the number of places whose src includes a switched-on source (Hide & Seek still held back), with per-source rows going from "45 of 90" to "Done · 90". Switched-on sources with no places say "Nothing there. Fair enough." Only those places land in the store. "Keep going in the background" goes to Find with a pill "64 of 105 in" that fills and disappears.

A FEW TO CHECK: one card at a time from data.fuzzyChecks: 'You saved (in Notion) "que lo que dominican food". Is it this place?', the matched place (name, cuisine, city, Google rating) and the why line. "Yes, that's it", "Pick another" (a sheet with real-typing search over my places; a pick replaces the match), "Skip this one". A counter "2 of 7". Then: "105 places in. Future you says thanks." and "We guessed moods for your places. Fix them any time." with "Take me to my places".

PROFILE (from Me): Back; "You", "Saving places since Oct 2026. Eating at them, slowly."; live stats: places saved, visits, dishes rated, cities. MY SOURCES: a row per source: "Connected · 91 places · last import Nov 2" or "Not connected. Tap to hook it up."; each opens a sheet with Import again (spinner, then "On it. We'll ping you when it lands."), Disconnect or Connect (flips the row). Instagram's sheet has "Save from Instagram in one tap", which opens the Instagram demo (next step). PREFERENCES: Location (switch; off makes the Log tab open in search), Distance Miles | Km (Km shows every distance × 1.609), Guidebook opens on Newest | Top rated, Guessed moods (switch; off hides the sparkle line on Find). My moods: a sheet with the 9 moods and "+ Make your own mood" (real typing; the new mood appears in every mood picker). "Export my places (CSV)" downloads a real CSV of the store's places. "Send feedback": toast "Would open your mail app." "Start over": a sheet with "Cancel, keep everything" first, then "Yes, delete everything" (empties the store, back to Welcome). At the very bottom, a small "Reset demo" that restores the seed data and returns to Welcome, for handing the phone to the next tester.
```

**Check it:**
- Fresh load starts on Welcome; switch Instagram off on Pick sources and pull: Find says 19
  places (18 from Notion, plus Màstra from Google Maps).
- Reset demo, go through with defaults: 105 places, then 7 checks, then the summary.
- "Pick another" on the KeLoKe card: typing "dom" narrows live.
- Profile, Location off, then the Log tab: it opens straight in search.
- Distance Km: Asa Ramen reads 1.9 km.

---

## Prompt 9: Save from Instagram

```
Step 9: Save from Instagram, a simulated share sheet. Keep everything from earlier steps. Opens from the #share hash and from Profile > Instagram > "Save from Instagram in one tap". No tab bar on these screens.

INSTAGRAM POST (greyscale fake, clearly not the real app): a top bar with data.shareDemo.handle and a grey avatar circle; a square grey image block with an ImageIcon; icons Heart, MessageCircle, Send, Bookmark (lucide); the caption from data.shareDemo. A second post below it uses data.shareDemo.roundup (handle, caption, "11 places"). A small "Back to the app" link top left.

SHARE: tapping Send slides up a fake iOS share sheet: a row of grey app tiles (Messages, Notes, Mail) with "Food Critic" first and dark. Tapping it opens our sheet over the dimmed post:
- "Found it." with a card for the place in data.shareDemo.placeId: name, cuisine · city, "From @speakeasyhs's post.", two guessed mood chips (house rule 6) and "Moods guessed from the post. Fix them later."
- "Save": big, dark, first. Tap: a short spinner, the sheet closes, and a toast over the post: a Check icon and "Saved. Future you says thanks." plus a small "in 2.1 s", the seconds from tapping Send to Save.
- OPTIONAL, below Save: "Add to a list" (list rows, filled when picked, house rule 1, Instagram Food picked by default), "Add a note" (a text field).
- "Not it? Pick another" (search sheet with real typing) and "Open in app" (saves, then opens the place page).
Saving adds Hide & Seek to the store (its share: 1 is lifted), at the top of Recently saved, with from "Saved just now from @speakeasyhs's post", on the picked lists, and the note if typed. Find's count goes from 105 to 106. Sharing it again shows "Already in your places. Nice taste." with "Open in app".

ROUNDUP POST: sharing it shows "This post has 11 spots" with the places as filled rows, all picked. Because they're all already saved, Save all says "All 11 were already in. You're thorough." (no duplicates).
```

**Check it:**
- Open the app URL with `#share`: the fake post shows; Send, then Food Critic, opens our sheet.
- Tap inside the sheet on its heading: nothing closes. Tap Save: toast with "in N s".
- Back to the app: Find says "Search my 106 places" and Hide & Seek tops Recently saved.
- Share the same post again: "Already in your places."
- The roundup post's Save all adds nothing new and says so.

---

## If Make gets it wrong

Send one of these as its own message. Each names the rule so Make fixes the cause, not just the
screen you were on.

**It retyped or trimmed the data** (count is not 105, or places are missing):
```
Don't generate or edit src/data/places.json; I pasted it by hand. Revert any change you made to it, and read it as-is. Find must show "Search my 105 places".
```

**Sheets close when I tap inside them:**
```
House rule 2 is broken. Every bottom sheet must close only on a backdrop tap or a button. Put the backdrop and the panel as siblings (or stopPropagation on the panel's pointer and click events) so taps on headings, empty space, the handle or text inside the panel never close it. Apply this in the shared Sheet component and use that component everywhere.
```

**Checkboxes or radio buttons appeared:**
```
House rule 1 is broken. Replace every checkbox and radio button with a full-width row that, when picked, has a dark fill, a bold white label and a small Check icon at the right. Use one shared PickRow component everywhere: mood, cuisine, distance, guidebook cuisine, lists and share sheet.
```

**Filters reset when switching List and Map, or don't combine:**
```
Filters must live in the store, not in the List or Map component. One chip bar component reads and writes them; both views render from the same filtered array. Matching: AND across mood, cuisine, distance, Open now and Not been yet; OR within mood and within cuisine.
```

**Chips are clipped at the top or bottom:**
```
The chip bar clips chips. Give its scroll container 10px padding top and bottom, overflow-y visible, no fixed height smaller than chip height + 20px, and make sure the sticky header's height includes it.
```

**A dish shows a verdict nobody picked, or verdicts are in the wrong order:**
```
House rule 7 is broken. A new dish has verdict null. Show the three buttons as Skip it, Fine, Loved, left to right, none picked. Tapping the picked one sets null. Where a dish has no verdict, show only its name, with no "·" and no label.
```

**Pins are in the wrong place or upside down:**
```
Project pins with x = (lng - w) / (e - w) × width and y = (n - lat) / (n - s) × height, using the current view's n, w, s, e from data.map.views. North is up, so y grows as lat falls. Skip places whose lat or lng is null or outside the box, and count them in "off the map".
```

**Editing a visit creates a second one:**
```
"Edit this visit" must update the visit with that id in place. Keep the visit id in the log draft; on Save changes replace it in the visits array, don't prepend a new one.
```

**It rebuilt the app and lost earlier screens:**
```
Don't rewrite existing screens. Restore what you removed, then make only the change I asked for, touching only the files it needs.
```

**Emoji crept in:**
```
Replace every emoji and Unicode symbol used as an icon with the matching lucide-react icon. Text copy keeps no emoji either.
```

## Publishing for the peer test

- Use **Publish** in Make (top right) to put the app on a live URL that anyone with the link can
  open, on a laptop or a phone, without a Figma account. If your plan doesn't offer Publish,
  share the Make file's preview link instead; viewers may then need Figma access.
- Starting points, like the Figma prototype's: the plain URL (onboarding, "Full app"), `#find`,
  `#log`, `#guidebook`, and `#share` (Save from Instagram).
- On a phone, add it to the Home Screen for a full-screen feel (the frame drops under 500 px).
- State lives in memory: a reload resets everything, and so does Profile > Reset demo between
  testers.
- Record the link next to the Figma one in `design/usability-tests/` with the partner's
  feedback, and say which prototype each finding came from.
