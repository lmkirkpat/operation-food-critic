# Figma Make build kit: Operation Food Critic

Staged prompts for a coded, working prototype in Figma Make. Paste them **one at a time, in
order**, and run each "Check it" before you send the next. Make takes at most 2,000 characters
per message, so every block here is under 1,800. Spec: `../flow-map.md`. Data: `places.json`
(all 106 places); `places-slim.json` (the 25 places with a page in the Figma prototype) is a
smaller fallback for the code-view paste.

| Part | What it builds |
|---|---|
| 1a | Shell: frame, look, tab bar, empty data file |
| (paste) | You paste `places.json` into code view |
| 1b | Data store and helpers |
| 1c | House rules, for every screen from then on |
| 3a | Find home and search |
| 3b | Results and combinable filters |
| 3c | Place page |
| 4a | Find map: drawing and pins |
| 4b | Find map: controls and preview |
| 5a | Log: confirm or search |
| 5b | Log screen |
| 5c | Dishes and the Logged screen |
| 6 | Guidebook |
| 7 | Lists |
| 8a | Onboarding and starting points |
| 8b | Profile |
| 9a | Save from Instagram: post and share sheet |
| 9b | Save from Instagram: options, saving, roundup post |
| End | Fix-up prompts, and publishing for the peer test |

(There's no step 2 any more: loading the data happens between 1a and 1b.)

**How it differs from the Figma prototype, on purpose:** real typing everywhere, unlimited
dishes, filters over all 106 places (so counts are higher than Figma's "21 of 21"), every
log really lands in the Guidebook and on the place page, and edits update the same visit.
Hide & Seek starts unsaved, so Find says "105 places" until the Instagram share saves it. Search
everywhere offers "Add as my own spot" instead of always finding Wayback Burgers, because
Wayback is one of your real saves.

---

## Prompt 1a: shell

```
Build a mobile web app in React + TypeScript called "Operation Food Critic": my app for pooling restaurants I've saved to try, finding one for my mood, logging visits dish by dish, and keeping a guidebook of where I've been. This step is the shell only; later messages add screens.

FRAME: a centred 393×852 phone frame (rounded corners, status bar reading 9:41) on a light grey page. Under 500px wide, drop the frame and fill the viewport. Content scrolls inside; the tab bar and bottom buttons stay pinned.

LOOK (greyscale, close to my wireframes): white background; text #1A1A1A, secondary #6B6B6B; cards #F2F2F2, radius 14; chips are pills with a 1px #8A8A8A outline; primary buttons full width, 52px, #1A1A1A, bold white label, radius 14; secondary buttons white with a 1px dark outline. Inter or system font. Titles 28px bold. Section labels 11px grey caps. Greys only. Icons from lucide-react, never emoji.

NAVIGATION: bottom tabs Find (Search icon), Lists (List), Log (Plus in a dark circle, centre), Guidebook (BookOpen); active tab dark and bold. A round 36px "Me" button top right on Find and Guidebook pushes a Profile placeholder with Back. Use a state-based screen stack so Back returns where you came from.

DATA: create src/data/places.json containing exactly {"places":[],"visits":[]} and import it. Each tab shows its title and "Coming right up." Find's title is "What do I feel like?".
```

**Check it:**
- The app sits in a phone frame with four tabs; the Log tab is a dark circle with a plus.
- Tapping each tab switches screens; the active one goes dark and bold.
- "Me" opens a Profile placeholder and Back returns to the tab you were on.
- No emoji anywhere; icons are line icons.

### Now paste the data (no prompt)

Don't ask Make to type the data: a model retyping 50 KB drops or changes rows, and the file is
far over the 2,000-character message limit anyway.

1. **Code view (best).** In Make, open the code view, open `src/data/places.json`, select all,
   and paste the whole of `places.json` over it. Save.
2. **Attach the file**, if Make offers attachments in chat, with: "Replace
   src/data/places.json with this attached file, byte for byte. Don't retype or shorten it."
3. If the full file won't paste in code view, paste `places-slim.json` instead (25 places).
   It's also far over 2,000 characters, so it can't go in a chat message either.

## Prompt 1b: data store

```
Add the data store. src/data/places.json now holds my real data (106 places); never edit, regenerate or reformat it.

Build an in-memory store (React context + useReducer; no backend, no localStorage) seeded from it: places (skip any with share: 1 for now), lists, visits, each place's kept moods, find filters and the log draft. It must read every top-level key: now, origin, moods, quickMoods, cuisineGroups, quickCuisines, lists, sources, ratingLabels, verdicts, recentlySaved, logGuess, fuzzyChecks, shareDemo, map, places, visits.

Helpers: distanceLabel(mi) gives "0.4 mi", "42 mi", or "—" when null. isOpenNow(place) uses the fixed clock data.now.time (9:41 AM); hours = [open, close] in decimal 24h, close may exceed 24, null = unknown. Also placeById and visitsForPlace. place.lists holds ids from data.lists. Optional fields: locs, status (closed | moved | popup), fig, share. Nothing may crash on a null city, lat, lng, mi, hours or google.

Find's search field reads "Search my N places" (N from the store; "place" when 1).
```

**Check it:**
- Find reads "Search my 105 places" (full file) or "Search my 24 places" (slim). Hide & Seek is
  held back for the Instagram demo.
- Nothing on screen shows "undefined" or "NaN".

## Prompt 1c: house rules

```
Remember these rules for every screen from now on:
1. Picks show as a fill: picked = dark fill, bold white label, small Check icon. Never checkboxes or radio buttons; single choices use the same filled row.
2. Bottom sheets slide up over a dimmed backdrop and close ONLY on a backdrop tap or a button. Taps inside the panel never close it.
3. Switches have no On/Off text: on = dark track, knob right; off = light track with a dark outline, knob left. The whole row toggles.
4. Whole rows, cards and bars are the tap target, never just their label; at least 44px tall.
5. Every button that changes something shows the press (scale 0.97); if it takes time, a spinner replaces its label at a fixed width and it's disabled while working (fake 600ms).
6. Moods are guessed by the app. A guessed mood chip has a Sparkles icon and a dashed outline until kept or changed; kept moods are solid. Never colour alone.
7. Dish verdicts are Skip it · Fine · Loved, in that order. No default: an untagged dish shows only its name. Tapping the picked verdict again clears it.
8. Respect prefers-reduced-motion: swap slides and bounces for fades.
9. Copy is playful, confident, a little cheeky, never in the way. Example: "Saved. Future you says thanks."
10. Invented people only: never real names, emails or phone numbers.
Apply them to what's built so far.
```

**Check it:**
- Nothing new on screen yet; tabs still press with a slight shrink. The rules show up from 3a on.

---

## Prompt 3a: Find home and search

```
Add the Find screens. Keep everything built so far.

FIND HOME: title "What do I feel like?", Me button, search field, then a List | Map toggle (Map opens Results in map view; until the map exists, show "Map coming next"). Quick starts: MOODS chips from data.quickMoods, with a line led by a Sparkles icon: "Moods are guessed by the app. Fix them on any place."; CUISINE chips from data.quickCuisines; DISTANCE chips Near me (under 5 mi) and Under 15 min (under 15 mi). A quick chip clears all filters, sets itself and opens Results. Then RECENTLY SAVED: cards for data.recentlySaved.

SEARCH (real typing): filters live as I type, ignoring case and accents, on name, cuisine, city and note. "ramen" finds Asa Ramen, Mensho Ramen and Koyote; "meraki" finds Meráki. Results replace the home content; a row opens the place (a placeholder page for now). Last row: "Search everywhere"; tapping it shows "Not in your places yet." and a button 'Add "<typed>" as my own spot' that adds a place with that name, city "Somewhere", no moods, and opens it. Clearing the field brings the home back.
```

**Check it:**
- Type "ram": Asa Ramen, Mensho Ramen and Koyote appear as you type.
- Type "meraki" (no accent): Meráki Greek Grill shows.

## Prompt 3b: Results and filters

```
Add Results to Find. Keep everything built so far.

RESULTS: sticky header with Back, "Results", List | Map, and ONE chip bar: Mood ▾, Cuisine ▾, Open now, Not been yet, Distance ▾. It scrolls sideways with 10px top and bottom padding so no chip is ever clipped. An active chip is filled and names the pick ("Quick bite", "2 moods", "Under 15 mi").
- Mood ▾: a sheet with all 9 moods as full-width rows with counts; pick several; Clear and Done.
- Cuisine ▾: the same, with data.cuisineGroups.
- Distance ▾: Any, Under 5 mi, Under 15 mi, Under 30 mi; one choice; closes on pick.
- Open now and Not been yet are toggle chips.
Filters combine: AND across kinds, OR within a kind. Open now uses isOpenNow. Not been yet hides places with a visit. Keep filter state in the store so List and Map share it.
LIST: "12 of 105 places, nearest first", rows by mi (nulls last): name; cuisine · city · distance; the note on one line; a "Been" tag if visited; closed places greyed with "Temporarily closed". Nothing matches: "Nothing matches. Loosen a filter?" and a "Clear filters" button.
```

**Check it:**
- Quick bite, then Cuisine ▾ Mexican, then Not been yet: Holy Taco drops out, Carnitas stays.
- Add Open now: Carnitas goes too (it opens at 10), and the empty state offers Clear filters.
- Tap a heading inside a sheet: it stays open. Tap the dimmed backdrop: it closes.

## Prompt 3c: Place page

```
Add the Place page (replace the placeholder). Keep everything built so far.

PLACE: Back, name, cuisine · city · distance, "Open now · until 9 PM" or "Closed now · opens 11 AM", and "N locations" if locs.
MOODS: chips per house rule 6, plus "Edit moods": a sheet with this place's moods on top (tap to keep or remove) and the other moods below to add; Done. Editing confirms a mood, so it loses the guessed mark everywhere.
WHY I SAVED IT: the note, then "From " + from. ON LISTS: list names. MY VISITS: date, "4 of 5", dishes; or "Not been yet."
Buttons: Directions (toast "Would open Maps."); Add to list (a sheet of lists as rows, filled when the place is on them; toggling updates the place's lists); Log a visit (primary; for now a toast "Logging lands next.").
```

**Check it:**
- Open Asa Ramen: "Closed now · opens 11 AM", three dashed mood chips, the Nov 27 visit.
- Edit moods, keep Cozy: its dashed outline and sparkle go solid.
- Add to list: picking Instagram Food fills the row, and ON LISTS updates behind the sheet.

---

## Prompt 4a: Find map, drawing and pins

```
Add the Find map: the Map side of Results, under the SAME chip bar and filters. List | Map keeps every filter.

Draw it as an SVG: no tiles, no network. Start on the view data.map.default; each view in data.map.views is a box (n, w, s, e). Project x = (lng - w) / (e - w) × width and y = (n - lat) / (n - s) × height, so north is up. Draw a light grey background, data.map.roads as mid-grey polylines (I-15 thicker), Utah Lake from data.map.lakes as a soft grey ellipse (rLat, rLng), and data.map.labels as small grey text.

PINS: each filtered place whose lat/lng is inside the view is a dark MapPin icon with a 44px tap area. In the Wasatch Front view, pins closer than 24px merge into a dark circle showing the count; tapping one switches to the view that fits it (Downtown Salt Lake or Utah County). Places outside the view aren't drawn; a pill at the bottom, "11 off the map" (live count), opens a sheet listing them as place rows.
```

**Check it:**
- The map shows pins along I-15 with Utah Lake; Salt Lake is a numbered cluster.
- Tap the cluster: it zooms to Downtown Salt Lake and the pins separate.
- "11 off the map" lists The Red Llama, Rosario's, Olé Churros, The Pub and the others.

## Prompt 4b: Find map, controls and preview

```
Add to the Find map:

CONTROLS: a count pill top left, "N of M on the map" (N = filtered places in view, M = all places with coordinates in the Wasatch Front box). "+" and "−" on the right step through the views Downtown Salt Lake, Utah County and Wasatch Front; a recentre button (LocateFixed icon) returns to the default; a "You" dot at data.origin.

PREVIEW: tapping a pin enlarges it (ringed) and slides up a card: name, cuisine · distance, the note, two guessed mood chips, and "Open" to the place page. Tapping the map or another pin swaps or closes it in one tap. If the pin is low on screen, show the card at the top so it never covers the pin.

When filters leave nothing on the map, show the "Nothing matches. Loosen a filter?" card with Clear filters over it.

Optional, only if I ask later: a real tile map (Leaflet + OpenStreetMap). It needs network access, so keep the SVG map as the default.
```

**Check it:**
- Set Mood ▾ Cozy and Open now on the map, flip to List and back: same filters, same count.
- Tap a pin, then Open: the place page opens.
- "+" and "−" step between the three views; recentre returns to Wasatch Front.

---

## Prompt 5a: Log, confirm or search

```
Add logging, part 1: finding the place. Keep everything built so far.

The Log tab opens "You're at Asa Ramen?" (data.logGuess) with its cuisine and distance, a big "Yes, log it" and a "Not here" button. Under them, a full-width bar "Somewhere else? Search my places" (Search icon) and NEARBY rows for data.logGuess.nearby.

"Not here" or the bar switches to search: field focused, typing filters my places live, then a "Search everywhere" row offering 'Add "<typed>" as my own spot' (as on Find). Picking any place opens the log screen for it (a placeholder with the place name until the next part). Cancel returns to the previous tab.

If the Location preference is off (Profile, built later), open straight in search.
```

**Check it:**
- Log tab: "You're at Asa Ramen?" with Holy Taco and Carnitas under NEARBY.
- Tap the search bar, type "cap": Caputo's shows; tap it and the placeholder names it.

## Prompt 5b: Log screen

```
Add the log screen, replacing the placeholder:

HEADER: the place name and a small "Change" link back to search. If the place has visits: "Last time: 4 of 5, loved the tonkotsu ramen" (latest rating and its first loved dish, lowercased; no dish part if none was loved).
RATING: five large square buttons 1 to 5 in a row; tapping fills up to that number; the label reads "4 of 5 · Really good" from data.ratingLabels. A small bounce on tap.
DATE: a "Today" row; Change opens a native date input.
MOODS: the place's moods; tapping a chip cycles Guessed → Kept → Off.
DISHES: the list, then "+ Add a dish" (wired in the next part).
NOTE: a multi-line field, placeholder "What do you want to remember?"
SAVE, pinned at the bottom: disabled and reading "Rate it to save" until there's a rating, then "Save visit". It saves with a spinner (house rule 5).
CANCEL with anything entered asks in a sheet "Keep this draft?" with "Keep it" and "Toss it". A kept draft returns next time as "Picking up where you left off at Asa Ramen".

SAVING writes a visit {id, placeId, date, rating, dishes [{name, verdict|null}], note} to the top of the store's visits; Kept and Off moods update that place everywhere. Then show a toast "Saved. Future you says thanks." until the next part adds the Logged screen. Wire the place page's "Log a visit" to this screen for that place.
```

**Check it:**
- "Yes, log it": the log screen for Asa Ramen shows "Last time: 4 of 5, loved the tonkotsu
  ramen".
- Save reads "Rate it to save" and can't be tapped; tap 4 and it becomes "Save visit".
- Type a note, Cancel: "Keep this draft?" appears; Keep it, then log again: the draft is back.

## Prompt 5c: dishes and Logged

```
Add to the log screen: dishes and the Logged screen.

"+ Add a dish" opens a sheet: a name field (focused); the verdict buttons Skip it · Fine · Loved (house rule 7: none picked, tap the picked one to clear); "Add a photo" (toast "Photos come with the real app."); "Add another" (saves it and clears the sheet) and "Done". Tapping a dish opens the same sheet as "Edit dish" with "Remove dish". No limit on dishes. An untagged dish shows only its name.

LOGGED (after Save, replacing the toast): "Saved. Future you says thanks." with a quick burst of grey dots (reduced motion: a fade), a card with the place, rating and dish count, then "See it in my guidebook" and "Done" (back to where the log started: the place page, or Find).

After saving, the place page shows the visit at the top of MY VISITS, and lists show its "Been" tag.
```

**Check it:**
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

## Prompt 8a: Onboarding

```
Add onboarding. Keep everything built so far.

START: on load read window.location.hash; #find, #log, #guidebook and #share open there with the seeded store; anything else starts on Welcome.
WELCOME: "Operation Food Critic", "Every place you've saved, finally in one spot.", "Instagram saves, Notion lists, Maps pins. We'll round them up so you can find them when you're actually hungry.", "Bring my saves in", and "Start from scratch" (empty store; Find says "Nothing here yet." with "Bring saves in" and "Add a place").
PICK SOURCES: "Where do your saves live?", a row per data.sources (label, blurb, switch per house rule 3), on as in the data, and "Pull them in".
PULLING THEM IN: a big counter climbs over about 4 s to the number of places whose src includes a switched-on source (Hide & Seek still held back); per-source rows go from "45 of 90" to "Done · 90"; on sources with no places: "Nothing there. Fair enough." Only those places land in the store. "Keep going in the background" goes to Find with a pill "64 of 105 in" that fills and disappears.
A FEW TO CHECK: one card at a time from data.fuzzyChecks: 'You saved (in Notion) "que lo que dominican food". Is it this place?', the matched place (name, cuisine, city, Google rating) and the why line; "Yes, that's it", "Pick another" (search sheet, real typing; a pick replaces the match), "Skip this one"; a counter "2 of 7". Then "105 places in. Future you says thanks." and "We guessed moods for your places. Fix them any time." with "Take me to my places".
```

**Check it:**
- Fresh load starts on Welcome; switch Instagram off on Pick sources and pull: Find says 19
  places (18 from Notion, plus Màstra from Google Maps).
- Reload, go through with defaults: 105 places, then 7 checks, then the summary.
- "Pick another" on the KeLoKe card: typing "dom" narrows live.

## Prompt 8b: Profile

```
Add the Profile screen (from Me), replacing the placeholder:

Back; "You"; "Saving places since Oct 2026. Eating at them, slowly."; live stats: places saved, visits, dishes rated, cities.
MY SOURCES: a row per source, "Connected · 91 places · last import Nov 2" or "Not connected. Tap to hook it up." Each opens a sheet: "Import again" (spinner, then "On it. We'll ping you when it lands."), and Disconnect or Connect (flips the row). Instagram's sheet adds "Save from Instagram in one tap", which opens the Instagram demo (#share, built next).
PREFERENCES: Location (switch; off makes the Log tab open in search); Distance Miles | Km (Km shows every distance × 1.609); Guidebook opens on Newest | Top rated; Guessed moods (switch; off hides the sparkle line on Find).
MY MOODS: a sheet with the 9 moods and "+ Make your own mood" (real typing; the new mood appears in every mood picker).
"Export my places (CSV)" downloads a real CSV of the store's places. "Send feedback": toast "Would open your mail app." "Start over": a sheet with "Cancel, keep everything" first, then "Yes, delete everything" (empties the store, back to Welcome). At the very bottom, a small "Reset demo" restores the seed data and returns to Welcome, for handing the phone to the next tester.
```

**Check it:**
- Location off, then the Log tab: it opens straight in search.
- Distance Km: Asa Ramen reads 1.9 km.
- Guidebook opens on Top rated: the Guidebook tab now opens on Top rated.
- Reset demo: back on Welcome with the seed data.

---

## Prompt 9a: Save from Instagram, post and share sheet

```
Add Save from Instagram, a simulated share sheet. Keep everything built so far. It opens from #share and from Profile > Instagram. No tab bar on these screens.

POST (a greyscale fake, clearly not the real Instagram): a top bar with data.shareDemo.handle and a grey avatar circle; a square grey image block with an Image icon; Heart, MessageCircle, Send and Bookmark icons; the caption from data.shareDemo. A "Back to the app" link top left.

SHARE: tapping Send slides up a fake iOS share sheet: a row of grey app tiles (Messages, Notes, Mail) with "Food Critic" first and dark. Tapping it opens our sheet over the dimmed post:
- "Found it." and a card for data.shareDemo.placeId: name, cuisine · city, "From @speakeasyhs's post.", two guessed mood chips (house rule 6), "Moods guessed from the post. Fix them later."
- "Save": big, dark, first. Tap: short spinner, the sheet closes, and a toast over the post: a Check icon, "Saved. Future you says thanks." and a small "in 2.1 s" (seconds from tapping Send to Save).
```

**Check it:**
- Open the app URL with `#share`: the fake post shows; Send, then Food Critic, opens our sheet.
- Tap inside the sheet on its heading: nothing closes. Tap Save: toast with "in N s".

## Prompt 9b: Save from Instagram, options and saving

```
Add to the Instagram share sheet:
- OPTIONAL, below Save: "Add to a list" (list rows, filled when picked per house rule 1; Instagram Food picked by default) and "Add a note" (a text field).
- "Not it? Pick another" (a search sheet with real typing) and "Open in app" (saves, then opens the place page).

Saving adds Hide & Seek to the store (lift its share: 1): top of Recently saved, from "Saved just now from @speakeasyhs's post", on the picked lists, with the note if typed. Find's count goes from 105 to 106. Sharing it again shows "Already in your places. Nice taste." with "Open in app".

ROUNDUP: a second post below the first, from data.shareDemo.roundup (handle, caption, "11 places"). Sharing it shows "This post has 11 spots" with the places as filled rows, all picked. They're all saved already, so "Save all" says "All 11 were already in. You're thorough." and adds no duplicates.
```

**Check it:**
- Back to the app after saving: Find says "Search my 106 places" and Hide & Seek tops Recently
  saved.
- Share the same post again: "Already in your places."
- The roundup post's Save all adds nothing new and says so. (The slim data has no roundup post.)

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
