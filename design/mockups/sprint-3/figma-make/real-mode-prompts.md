# Figma Make real-mode kit: closer to the real app

Staged prompts that take the finished, restyled Make build (`prompts.md` through 9b, then
`restyle-prompts.md` through F6) and make it behave like the real app would: your own clock,
your location, memory across reloads, real photos, real Maps hand-offs, real streets, and a
capture path that works from the iPhone share sheet. Paste one at a time, in order, and run
each "Check it" before the next. Every block is under 1,800 characters (Make's limit is 2,000).
Written 2026-12-01, to run before the MSB 341 peer test.

| Part | What it adds |
|---|---|
| RM0 | House rule 14: Demo mode stays exactly as it is |
| RM1a | Demo and Real modes; Real remembers across reloads |
| RM1b | Back up and restore |
| RM2a | Real clock |
| RM2b | Real location: distances, Nearest, "You're at …?" |
| RM3 | Directions open Maps |
| RM4 | Real photos on dishes |
| RM5 | Search finds dishes |
| RM6 | Add to Home Screen (installable) |
| RM7a | Real map: streets and pins |
| RM7b | Real map: clusters, controls, fallback |
| RM8a | Save from a link: the sheet and the lookup |
| RM8b | Save from a link: arriving from the share sheet, and capture times |
| End | The iPhone Shortcut, fix-ups, and testing on a phone |

## Before you start: protect the peer-test build

These prompts go into the same Make file you'll show testers, so a bad rebuild could break it.
**Duplicate the Make file first** (or note the current version in Make's version history) and
run this kit on the copy. Publish the copy only when every "Check it" passes, and check the
Demo-mode list at the end of RM8b before you swap the link.

## The idea: two modes

- **Demo** (the default) is the build exactly as it is today: 9:41, south Orem, "You're at Asa
  Ramen?", the seed data, the drawn map, and a reload resets everything. Testers see this.
- **Real** is for you: your clock, your location, the 106 places with no visits, and everything
  you log is kept on this phone. You switch in Profile.

Shared improvements (Directions, photos, dish search, the Home Screen icon, Save from a link)
work in both modes, because they don't change any check a tester runs.

**What stays fake, even in Real mode:**
- Positions come from geocoding each address (`glat`/`glng`), which puts a pin on the building
  or the right block, not the door. Four places have no geocoded spot and keep approximate
  ones, so "You're at …?" can still guess wrong. That's the real app's lookup problem too
  (insights, belief 1).
- Hours are from the data, not live; places that changed hours won't know.
- Saving lives in one browser on one phone. There's no account and no sync (that waits for
  `decisions/003`).
- Onboarding's import is still the demo; Real mode starts from the already-pooled 106 places.

---

## Prompt RM0: house rule 14

```
Remember a new house rule for every message from now on:
14. The app has two modes, built next. DEMO is the app exactly as it is today: the fixed clock data.now (9:41 AM), the fixed origin data.origin (south Orem), the data.logGuess guess (Asa Ramen), the seed data, the drawn SVG map, and nothing saved across reloads. Every check a tester runs in Demo must keep passing. Anything real (the device clock, location, saving, real map tiles) happens in REAL mode only, unless a message says the change applies to both modes.
Don't change anything on screen yet.
```

**Check it:**
- Nothing changes on screen.

## Prompt RM1a: modes and memory

```
Add Demo and Real modes (house rule 14). Keep every screen, flow and copy.

PROFILE: a MODE row first under the stats: Demo | Real as two keys (picked = accent fill). Picking Real opens a sheet: "Real mode keeps what you log on this phone, and uses your clock and location." with "Start with my places" (primary) and "Not yet". Starting loads every place in the data (Hide & Seek included, lists as in the data, moods as guessed) with NO visits, and opens Find. Switching back to Demo never deletes Real data; picking Real again picks up where it was, with no sheet.

SAVING (Real only): after every change, debounced 300ms, write the store's changeable state (places with their moods and lists, lists, visits, preferences, the log draft) to localStorage "ofc-real-v1" with a version field. Keep the mode in "ofc-mode".

ON LOAD: #demo forces Demo and #real forces Real (both then save that choice); otherwise the last mode, default Demo. Real skips Welcome and opens Find (the #find, #log, #guidebook and #share starting points still work).

NEVER TREAT UNREADABLE DATA AS EMPTY: if "ofc-real-v1" exists but won't parse or has no places array, copy it to "ofc-real-broken-" + Date.now(), start Real from the data, and show "Couldn't read your saved data. Nothing was deleted." If a write fails (storage full), show "This phone's out of room for the app. Back up, then clear some photos." once.

In Real mode, Profile's "Start over" (after its sheet) clears "ofc-real-v1" and restarts Real fresh, and "Reset demo" is hidden.
```

**Check it:**
- Profile shows Demo picked. Everything behaves as before; reload resets as before.
- Pick Real, "Start with my places": Find, Guidebook empty ("Your first stamp goes here.").
- Log a visit, reload the page: still in Real, the visit is still in the Guidebook.
- Switch to Demo: the three seed visits are back. Switch to Real: your visit is back.
- Open the URL with `#demo`: Demo, seed data, whatever mode you were in.

## Prompt RM1b: back up and restore

```
Add backup and restore to Profile, in both modes, under "Export my places (CSV)".

"Back up my guidebook" downloads ofc-backup-YYYY-MM-DD.json: the same state Real mode saves (places, lists, visits, preferences), plus every photo as a data URL once photos exist. The button shows a spinner while it builds the file (house rule 5).

"Restore a backup" opens a file picker for .json. Check the file has a version, a places array and a visits array; if not, a toast "That file isn't a Food Critic backup." and change nothing. If it is, a sheet: "Replace what's here with this backup? It has N places and N visits." with "Cancel, keep what's here" first and "Replace it" second. Replacing switches to Real mode, loads the backup, saves it, and opens the Guidebook.

These are the only safety net for Real mode (it lives in one browser), so after every 5th visit logged in Real mode, show a one-time toast "5 more visits in. Worth a backup?" that opens Profile.
```

**Check it:**
- Back up in Real mode: a .json file downloads with your visit in it.
- Start over, then Restore that file: the visit is back in the Guidebook.
- Restore any other .json: "That file isn't a Food Critic backup." and nothing changes.

---

## Prompt RM2a: real clock

```
Real mode uses the real clock (house rule 14: Demo keeps 9:41).

NOW: one helper now() returns the device time in Real mode and data.now in Demo. Everything reads it: the status bar time in the phone frame, isOpenNow, the "Open now · until 9 PM" / "Closed now · opens 11 AM" line, the Open now filter, the log's "Today", the Guidebook's "Today" label and month headers, and new visit dates. Recompute open/closed every minute while the app is open.

HOURS PAST MIDNIGHT: hours are [open, close] in decimal 24h and close may exceed 24 (Franklin Ave is [16, 25], open until 1 AM). A place is open at hour h (decimal, today) if open <= h < close, OR if close > 24 and h < close - 24 (still open from yesterday). The line then reads "Open now · until 1 AM". Hours null: "Hours unknown", and Open now leaves the place out.

DATES: visit dates are local calendar dates (YYYY-MM-DD from the device's local time, never UTC), so a 10 PM dinner doesn't land on tomorrow.
```

**Check it:**
- Real mode: the status bar shows the time on your phone, and Open now matches real hours for
  a place you know.
- Real mode after 6 PM: log a visit; the Guidebook shows today's date, not tomorrow's.
- Demo: still 9:41, Asa Ramen still "Closed now · opens 11 AM".

## Prompt RM2b: real location

**First, paste the data again.** `places.json` now carries `glat` and `glng`: positions geocoded
from each address on 2026-12-01 (US Census geocoder, OpenStreetMap where that failed). The old
`lat`/`lng` were off by 0.2 mi on average and up to 1.7 mi, too far for a 0.25 mi "You're at"
guess. 102 of 106 places have them; Milkshake Madness, Rowley's Red Barn, Whidbey's and Uncle
Boggy's couldn't be pinned to an address and keep the approximate ones. `lat`/`lng` are
unchanged, so Demo's map and counts don't move. Paste it in code view over
`src/data/places.json` (as after prompt 1a), then send this:

```
Real mode uses the device location (house rule 14: Demo keeps data.origin and data.logGuess).

ASK IN CONTEXT: don't ask at start. The first time Real mode needs a position (Find's NEAREST, Near me, Under 15 min, the Log tab, the map's recentre), call navigator.geolocation, then keep a watch while the app is open. Until a fix arrives, use data.origin.

POSITION: in Real mode a place sits at glat/glng (geocoded from its address) when present, else lat/lng; Demo always uses lat/lng. Use this everywhere Real mode needs a place's position (distance, the guess, the map).

DISTANCE: straight-line (haversine) miles × 1.25 for roads, from the current position to the place's lat/lng; under 10 shows one decimal ("1.4 mi"), else whole miles; Km preference still applies. Replace place.mi everywhere it's read in Real mode (rows, sorting, distance filters, the map preview, plates). Null lat/lng: "—", sorted last. Recompute when the position moves more than 0.1 mi.

LOG GUESS: the nearest place with coordinates within 0.25 mi becomes "You're at <name>?"; NEARBY lists the next 3 within 2 mi. Nothing within 0.25 mi: open straight in search, with "CLOSEST SAVED" rows (the 3 nearest) above the field's results.

DENIED OR UNAVAILABLE: use data.origin, and show one ink-2 line on Find and the Log tab: "Location's off, so distances are from south Orem." Profile's Location switch then reads off; turning it on asks again, and if the browser blocks it, a toast "Your browser is blocking location for this site. Allow it in its settings."
```

**Check it:**
- On your phone, Real mode, Find: the browser asks for location once; NEAREST reorders to
  what's actually near you.
- Say no: the "Location's off" line shows and distances are from south Orem.
- At a saved place, the Log tab asks "You're at …?" for it. Note it if it guesses wrong
  (that's evidence, not a bug to hide).
- Demo: "You're at Asa Ramen?" and the same distances as before.

---

## Prompt RM3: Directions open Maps

```
Make Directions real, in both modes. On the Place page, the "Directions" key (and the map preview's, if it has one) opens the place in a maps app instead of the toast.

Destination: the place's address if it has one, else "lat,lng", else its name plus city. On iPhone, iPad and Mac (check navigator.userAgent / platform), open https://maps.apple.com/?daddr=<url-encoded destination>&q=<url-encoded name>. Everywhere else, open https://www.google.com/maps/dir/?api=1&destination=<url-encoded destination>. Use window.open with "_blank" (in the installed Home Screen app, a plain link with target _blank).

A place with no address, no coordinates and no city (one you added as "my own spot") shows the key disabled with a small line "No address yet."
```

**Check it:**
- On your iPhone, Directions on Asa Ramen opens Apple Maps with directions to it.
- On a laptop it opens Google Maps in a new tab.

---

## Prompt RM4: real photos

```
Make "Add a photo" real in the dish sheet, in both modes (house rule 14 still holds: no other Demo change).

PICK: "Add a photo" opens a hidden <input type="file" accept="image/*"> (no capture attribute, so iPhone offers camera or library). Shrink it in a canvas to at most 1080px on the long side, JPEG quality 0.75, honouring EXIF orientation (createImageBitmap with imageOrientation "from-image"). Show a spinner on the key while it works (house rule 5).

SHOW: in the dish sheet, the photo as a 72px square thumbnail (radius 10, 1px rule outline) with "Change photo" and "Remove photo" keys. On the log screen and the Visit page's WHAT I ATE, a dish with a photo shows a 48px thumbnail at the left of its row; tapping it opens the photo full-screen over a dark backdrop (tap anywhere to close). The Guidebook cards stay as they are, without photos (no photo-card feed, ui-direction.md).

STORE: a dish gets photoId. Real mode keeps photos in IndexedDB (database "ofc", store "photos", key photoId) and loads them for display; Demo keeps them in memory. Deleting a dish or a visit deletes its photos. Backups include them as data URLs.
```

**Check it:**
- Log a visit, add a dish, Add a photo: the camera or library opens; the thumbnail shows.
- Save; the Visit page shows the thumbnail; tap it to see it full-screen.
- Real mode: reload; the photo is still there.
- A photo taken upright on the phone shows upright, not sideways.

---

## Prompt RM5: search finds dishes

```
Let Find's search find dishes and notes from my visits, in both modes. Keep place search as it is.

As I type, besides places, match (ignoring case and accents) each visit's dish names and note. If any match, show a section "DISHES AND NOTES" above the place results: one row per matching dish, "Gyoza · fine" (just the name if it has no verdict; the verdict word in accent for Loved), then "Asa Ramen · 27 Nov" in ink-2, and the place's S stamp on the right. A note match shows the note with the matched words in bold, one line with ellipsis, under the place name. Rows open that visit's Visit page. At most 5 rows, then "Show all N" expands the rest. Places still list below under "PLACES".

Empty state when nothing matches anywhere keeps the existing "Search everywhere" row.
```

**Check it:**
- Demo: type "gyoza": "Gyoza · fine, Asa Ramen · 27 Nov" shows above the places; it opens
  that visit.
- Type "spicy": Asa Ramen's note shows with "spicy" in bold.
- Type "ramen": dish rows first, then Asa Ramen, Mensho Ramen and Koyote under PLACES.

---

## Prompt RM6: Add to Home Screen

```
Make the app installable to the iPhone Home Screen and open full-screen, in both modes.

HEAD (index.html): <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">, apple-mobile-web-app-capable yes, apple-mobile-web-app-status-bar-style black-translucent, apple-mobile-web-app-title "Food Critic", theme-color #1D6470.

MANIFEST (/manifest.webmanifest, linked): name "Operation Food Critic", short_name "Food Critic", start_url "./", scope "./", display standalone, background_color #F6F4EE, theme_color #1D6470, icons 192 and 512.

ICON: a teal (#1D6470) square with a paper (#F6F4EE) BookOpen outline centred, no text. Make 180, 192 and 512 PNGs; if you can't write PNG files, draw it on a canvas at startup and set <link rel="apple-touch-icon"> to the canvas data URL.

ON A REAL PHONE (under 500px, or display-mode standalone): no fake status bar and no phone frame. The real one shows through, so the top inset becomes env(safe-area-inset-top) + 14px instead of 68px (keep 68px inside the desktop frame), plates and the Welcome cover still run up behind it, and the tab bar and pinned buttons add env(safe-area-inset-bottom). No rubber-band scroll on the whole page: only the content area scrolls.
```

**Check it:**
- iPhone Safari, Share → Add to Home Screen: a teal book icon named "Food Critic".
- Open it from the Home Screen: no Safari bars, no fake 9:41, nothing under the Dynamic Island
  or the home indicator; plates run up behind the real status bar.
- Laptop: still the framed phone with 9:41.

---

## Prompt RM7a: real map, streets and pins

```
Add a real street map (Leaflet with the react-leaflet package). House rule 14: Demo keeps the drawn SVG map by default.

PROFILE PREFERENCE: "Map" with Real streets | Drawn. Default Real streets in Real mode, Drawn in Demo. Both read the same filtered places, chip bar, count pill and preview card; only the drawing changes.

TILES: CARTO light, https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png, with the attribution "© OpenStreetMap contributors © CARTO" kept visible, small, bottom left. Warm them to the paper look with a CSS filter on the tile pane only: sepia(0.25) saturate(0.8) brightness(1.02). Import leaflet/dist/leaflet.css. The map fills the area under the chip bar with an explicit height.

PINS: a Leaflet divIcon per place (never the default image icons): the accent MapPin with a 44px tap area. The selected pin gets the 3px paper and 2px accent rings and the preview card as now. The "You" dot sits at the current position (Real) or data.origin (Demo).

START: fit the bounds of the filtered places that have coordinates (padding 40px, max zoom 15). No places: Utah County's box from data.map.views.
```

**Check it:**
- Real mode, Map: warm, quiet streets; teal pins; tap one for the preview, then Open.
- Pinch and drag work; the page itself doesn't scroll while you pan.
- Demo: still the drawn map. Profile › Map › Real streets switches it.

## Prompt RM7b: real map, clusters, controls, fallback

```
Finish the real street map.

CLUSTERS: no plugin. After every zoom or move, group visible pins closer than 32px on screen into an accent circle with the on-accent count. Tapping a cluster zooms to fit its places.

CONTROLS (keep the raised-key look): the count pill top left reads "N on the map" (filtered places inside the current view); "+" and "−" zoom one level; recentre (LocateFixed) flies to the current position at zoom 14 in Real mode (asking for location the first time, RM2b), or back to the starting bounds in Demo. The "N off the map" pill counts filtered places outside the view plus those without coordinates, and opens the same sheet as now.

LIST MAP: a list's Map view uses the same real map with only that list's places, no chip bar.

FALLBACK: if no tile has loaded after 4 seconds (offline, or blocked), swap to the drawn map with a small line "No signal for the street map. Here's the drawn one." The Map preference stays as set.

Never let the map catch taps meant for sheets: open sheets sit above it (z-index) and Leaflet's controls stay below the chip bar.
```

**Check it:**
- Zoom out: Salt Lake pins merge into a teal count; tap it to zoom in.
- Pan around: the count pill and "off the map" change.
- A list's Map view shows only that list.
- Turn on airplane mode, reload, open Map: the drawn map with the "No signal" line.

---

## Prompt RM8a: Save from a link, the sheet and the lookup

```
Add "Save from a link": the web app's honest version of the share sheet, in both modes.

ENTRY: on Find home, a key under the search field: Link icon, "Save from a link". It opens a sheet with a multi-line field "Paste an Instagram link or caption" and a "Paste" key (navigator.clipboard.readText; if refused, focus the field).

MATCH: as soon as there's text, look for my places. Normalise text and names: lowercase, no accents, apostrophes removed, other punctuation as spaces. A place matches if the text contains its full name, its id with dashes as spaces, or its core name (cut at the first &, | or "(", then drop trailing Market, Deli, Restaurant, Cafe, Kitchen, Bar, Grill, Bistro, Cocktails) when that core has 6 or more letters; or if an @handle equals any of those with spaces removed. A match shows "Already in your places. Nice taste." with "Open in app".

NO MATCH: a "Place name" field, prefilled with the best guess (the first @handle with _ and . as spaces, title-cased) and "Look it up", which calls https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=us&q=<name> (with viewbox -112.1,40.82,-111.45,39.93 and bounded=0), at most once a second; up to 5 results as rows (name, street and city). Picking one fills the slip. "None of these" saves it with just the name, as "my own spot".

THE SLIP (reuse the Instagram share sheet's): "FOUND IT · NEW ENTRY", name, city, guessed mood keys from caption words (cocktails → Date night, Late night; coffee → Cozy; taco, burger, sandwich → Quick bite; dessert → Sweet tooth; brunch → Brunch). SAVE adds the place with the next entry number, src Instagram, from "Saved from a link", note = the caption (the URL dropped), lat/lng/address from the lookup, and the picked lists. Then "Saved. Future you says thanks."
```

**Check it:**
- Paste a caption that names "Caputo's": "Already in your places."
- Paste one for a place you don't have, Look it up: real results; pick one, Save; it's on Find
  with the next entry number and a pin in the right spot on the street map.
- Paste a bare Instagram link: the name field is empty or a guess, and you type the name.

## Prompt RM8b: Save from a link, arriving from the share sheet

```
Let the iPhone share sheet (through a Shortcut) and Android's share sheet open "Save from a link" directly, and time every save.

ARRIVING: on load or on hashchange, if the hash is #save?t=<url-encoded text>, open Find with the Save from a link sheet already open and its field filled with the decoded text, and run the match at once. Then clear the hash so a reload doesn't reopen it. Same for a query string ?share=1&title=…&text=…&url=… (join the non-empty parts with a space).

ANDROID: add to the manifest "share_target": {"action": "./", "method": "GET", "params": {"title": "title", "text": "text", "url": "url"}} plus "share=1" on the action, so the installed app shows in Android's share sheet.

TIMING: start a timer when the sheet opens (or when the app loads from #save), stop it on SAVE. Show it in the saved toast as now ("in 9.4 s"). In Real mode keep every save's seconds and how it arrived (paste, shortcut, android) in the saved state. Profile gets a row "Capture times": "Median 9 s over 4 saves. Instagram's own save takes about 2." Tapping it opens a sheet listing each save: place, how it arrived, seconds, date.
```

**Check it:**
- Open the published URL with `#save?t=Dinner%20at%20Caputo%27s`: the sheet opens and says
  "Already in your places."
- Reload after that: the sheet doesn't reopen.
- Real mode, after two saves: Profile shows Capture times with a median.
- **Demo regression pass:** with `#demo`, run the Check it lists for 3b, 4a, 5a, 6, 7 and 9b in
  `prompts.md`. All must pass before you publish this copy for the peer test.

---

## The iPhone Shortcut (no prompt; set it up on your phone)

This is how a post in Instagram reaches the app from the share sheet, since a web app can't
appear there on its own (insights, belief 2).

1. Open **Shortcuts**, tap **+**, name it "Save to Food Critic".
2. Open the shortcut's details (the ⓘ or the settings at the top) and turn on **Show in Share
   Sheet**. Set it to receive **URLs** and **Text**.
3. Add **URL Encode**, with Shortcut Input.
4. Add **Text**: your published URL, then `#save?t=`, then the URL Encoded Text variable.
   For example `https://your-app.figma.site/#save?t=[URL Encoded Text]`.
5. Add **Open URLs** with that Text.
6. In Instagram: on a post, tap Share (the paper plane), then the system share option, then
   "Save to Food Critic".

**Catch:** "Open URLs" opens Safari, and on iPhone a Home Screen app keeps its own storage, apart
from Safari's. So saves that arrive by the Shortcut land in Safari's copy of Real mode, not the
Home Screen app's. For the capture test, use Real mode in Safari. Moving between the two takes
a backup and restore (RM1b). A native app wouldn't have this problem; note it if it gets in
the way, since it's evidence for the stack decision.

## If Make gets it wrong

**Demo changed** (a tester check fails, the clock isn't 9:41, the guess isn't Asa Ramen):
```
House rule 14 is broken. In Demo mode, now() must return data.now, the position must be data.origin, the log guess must be data.logGuess, the map must default to Drawn, and nothing may be read from or written to localStorage or IndexedDB except "ofc-mode". Gate every real feature on mode === "real". Restore Demo's behaviour exactly.
```

**Real mode forgets on reload:**
```
Real mode must hydrate from localStorage "ofc-real-v1" before the first render (read it synchronously in the store's initial state), and write after every change, debounced 300ms. Log nothing about the contents. Check that the write isn't skipped because the store compares old and new state by reference.
```

**The map is grey squares, tiles are scrambled, or it has no height:**
```
Import "leaflet/dist/leaflet.css" once at the app root. Give the map container an explicit pixel height (the space between the chip bar and the tab bar) and call map.invalidateSize() after the List | Map toggle and after the sheet or frame resizes. Use divIcon pins only; never Leaflet's default marker images.
```

**Location never asks, or asks on load:**
```
Ask for location only on the first use that needs it in Real mode (Find's NEAREST, Near me, Under 15 min, the Log tab, the map's recentre), with navigator.geolocation.getCurrentPosition, then watchPosition while the app is visible; clear the watch when it's hidden. Location doesn't work inside Make's editor preview: test on the published https link.
```

**Photos come out sideways or huge:**
```
Decode with createImageBitmap(file, { imageOrientation: "from-image" }), draw into a canvas at most 1080px on the long side, and export canvas.toBlob(…, "image/jpeg", 0.75). Store the blob in IndexedDB in Real mode; never store the original file.
```

**Look it up fails or returns nothing:**
```
Call Nominatim with fetch and no custom headers (the browser's Referer identifies the app), format=jsonv2, limit 5, countrycodes us, the Wasatch viewbox with bounded=0. Debounce to one request per second. On a network error, show "Couldn't reach the lookup. Save it with just the name?" with a Save key.
```

**The installed app shows Safari bars or content under the island:**
```
The installed app must use display standalone (manifest) and apple-mobile-web-app-capable yes. In standalone or under 500px, remove the fake status bar and frame, and use env(safe-area-inset-top) + 14px as the shared top inset and env(safe-area-inset-bottom) under the tab bar and pinned buttons. viewport-fit=cover is required for env() to be non-zero.
```

## Testing on a phone

- Location, the clock, Add to Home Screen and the Shortcut only behave for real on the
  **published** https link on your phone, not in Make's preview.
- Use Real mode for a week of actual meals. Note what felt fake or slow with `/usage-session`,
  especially the capture times against Instagram's 2 seconds and the "You're at …?" guesses.
- Before handing the phone to a tester: open the link with `#demo`.
