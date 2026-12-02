# Figma Make restyle kit: Travel Guide

Staged prompts that restyle the finished greyscale Make build (`prompts.md`, through 9b) into
the chosen direction. The visual spec is `../../../ui-direction.md`; read it if a prompt and
the screen disagree. Paste one at a time, in order, and run each "Check it" before the next.
Every block is under 1,800 characters (Make's limit is 2,000).

| Part | What it changes |
|---|---|
| R1 | Theme: fonts, colour tokens, raised keys, buttons |
| R2 | House rules, updated for the new look |
| R3 | Shared pieces: entry rows, numbers, stamps, plates, stat strip |
| R4 | Find and Results, with thumb tabs and the Region filter |
| R5 | Place page with pictograms |
| R6 | The rating dial |
| R7 | Log confirm, dishes and the Logged stamp |
| R8 | Guidebook and Visit |
| R9 | Lists |
| R10 | Onboarding and Profile |
| R11 | Map and Save from Instagram |
| F1 to F6 | Round 2 fixes for the first pass, the stove knob and its magnetic stops (already folded into R1 to R10) |
| End | Fix-ups |

Restyle only: no prompt here changes data, flows or copy unless it says so. If Make starts
rebuilding screens, use the last fix-up.

---

## Prompt R1: theme

```
Restyle the whole app. Change only styles and shared components; keep every screen, flow, copy and data as they are.

FONT: load Archivo from Google Fonts with the width axis (Archivo:wdth,wght@62..125,400..900) and use it everywhere.
Screen titles: 32px, weight 800, line-height 0.95, font-stretch 75%, uppercase, colour accent.
Section labels: 12px, 800, stretch 85%, uppercase, accent.
Body 14px/1.45 weight 400; small text 12px. Buttons 16px, 800, stretch 85%, uppercase.

COLOURS (CSS variables, used everywhere instead of greys):
paper #F6F4EE (app background), card #FFFDF8, ink #1C2733 (text), ink-2 #5F6872 (secondary), rule #DCD8CE (hairlines), edge #CDC7B8, accent #1D6470, accent-deep #11434B, on-accent #F6F4EE, danger #A33A2A (destructive only).
Accent is the ONLY colour: active picks, primary buttons, entry numbers, section labels, the active tab. No other hues, no gradients.

KEYS: every chip, secondary button and tappable card becomes a raised key: card fill, radius 10 (cards 12), box-shadow 0 0 0 1px rule, 0 3px 0 edge. On press-in (80ms) it moves down 2px and the edge shrinks to 1px; no scale. An active or picked key: accent fill, on-accent label, edge accent-deep.
PRIMARY BUTTON: 50px, radius 14, accent fill, on-accent label, 4px accent-deep edge, presses down 3px.
Radii allowed: 10, 12, 14, 22 (sheet tops), round. No pills.

TAB BAR: paper background, top hairline in rule, inactive ink-2, active accent and bold. The Log tab is a 40px raised accent key with a white Plus, centred inside its slot; nothing rises above the bar's top line.

LAYOUT: 16px side gutters on every screen; nothing touches the frame edge. 10px between stacked cards. Backgrounds run up behind the status bar; content starts 68px from the top.
```

**Check it:**
- The whole app is warm paper and navy ink with deep teal as the only colour.
- Headings are tall, narrow capitals; chips look like raised keys and dip when pressed.
- No screen lost content or behaviour.

## Prompt R2: house rules, updated

```
Update the house rules; they replace the old wording for rules 1, 3 and 5. Apply them to every screen built so far.
1. Picks show as a fill: picked = accent fill, on-accent bold label, small Check icon. Never checkboxes or radio buttons.
3. Switches: on = accent track, knob right; off = card track with a 1.5px ink-2 outline, knob left. Knob is card with a 2px edge underside. The whole row toggles.
5. Every button that changes something shows the press (moves down 2 to 3px, edge shrinks). If it takes time, a spinner replaces its label at a fixed width and it's disabled while working.
New 11. One accent colour only. Greys are the warm family (ink-2, rule, edge); never cool greys.
New 12. Motion: keys 80ms; sheets slide in 280ms ease-out and out in 200ms; tabs and Back don't animate. Under prefers-reduced-motion everything is a fade.
New 13. Contrast at least 4.5:1 for all text. Nothing below 12px except tab labels.
Rules 2, 4, 6, 7, 8, 9 and 10 stay as they are. Rule 6's guessed mood chip is now: no fill, 1.5px dashed ink-2 outline, Sparkles icon.
```

**Check it:**
- Mood ▾ sheet: picked rows are teal with a check.
- Profile switches are teal when on.
- A guessed mood on Asa Ramen is dashed with a sparkle; kept ones are raised keys.

## Prompt R3: shared pieces

```
Add shared components and use them where each screen asks for them in later messages. Keep everything built so far.

ENTRY NUMBER: every place has a stable number = its save order, padded to 3 digits (001 = oldest save). The data has no save dates, so build a stand-in order once at load: sort by an FNV-1a hash of id, then move data.recentlySaved to the end in reverse. Places saved in the app get the next number. Never changes with filters.

ENTRY ROW (replaces place rows on Results and lists): a grid of 30px | 1fr | auto. Left: the entry number, 18px, 800, stretch 65%, accent. Middle: name (15.5px, 700, stretch 90%, one line, ellipsis), then "cuisine · city" and the note in 12px ink-2, one line each. Right: the distance (12.5px, 600, ink-2) and, if visited, a small stamp under it. A 1px rule line between rows. Whole row tappable, min 44px. Closed places at 50% opacity with "Temporarily closed".

STAMP (shows MY rating; only for places I've visited, latest visit): a circle with an accent border and the number in Archivo 800, rotated -12deg, opacity 0.92, mix-blend-mode multiply. Sizes: S 28px (2px border, 11px number), M 54px (3px border, 22px), L 150px (5px double border; place name, number at 44px, date). Accessible name "Rated 4 of 5, Really good" (label from data.ratingLabels).

PLATE: a full-width accent band at the top of a screen: a 12px line in #D6E6E4 above the title in on-accent, screen-title style.

STAT STRIP: one raised card split in three equal cells by rule lines; each a number (22px, 800, stretch 70%, ink) over its label (11px ink-2).
```

**Check it:**
- Nothing obvious changes yet, except anywhere Make already swapped in the new row.
- Ask Make "What is Asa Ramen's entry number?" It should be the highest number (105 with the full data), since it's the newest save.

## Prompt R4: Find and Results

```
Restyle Find and Results with the shared components. Keep search, filters, map, behaviour and copy.

FIND HOME: title "FIND" (keep the Me button). Search field: card fill, radius 12, 1px rule outline, Search icon. Section label "WHAT DO I FEEL LIKE?" over the mood keys (with their Lucide icons: Zap Quick bite, Coffee Cozy, Heart Date night, Moon Late night, Egg Brunch, CakeSlice Sweet tooth), the sparkle line under them, then cuisine keys. Then "RECENTLY SAVED" and a new "NEAREST" section: entry rows for all places, nearest first (nulls last).

RESULTS: same header and chip bar, chips as keys; rows are entry rows; "12 of 105 places, nearest first" as a section label.

THUMB TABS on Find home and Results: three tabs pinned to the right edge below the header, 22px wide, vertical text 11px/800 uppercase white, rounded on the left only, 3px apart: UTAH COUNTY (#1D6470), SALT LAKE (#8F6A1C), FARTHER (#6D5A8C). These two colours are allowed ONLY here. The tabs sit in their own 30px strip: on these screens the content column ends 30px + 16px from the right edge, so tabs never cover the header, chips, keys or rows. Tabs start below the chip bar.
Tapping a tab sets a REGION filter (in the store, combined with the others by AND) and opens Results; it shows in the chip bar as an active key with the region name and an X icon that clears it. Tapping the same tab again clears it.
Regions by city: Utah County = Orem, Provo, Pleasant Grove, American Fork, Lehi, Highland, Spanish Fork, Santaquin, Saratoga Springs, Sundance. Salt Lake = Salt Lake City, South Salt Lake, Murray, Holladay, Cottonwood Heights, Sandy, Draper, Riverton, South Jordan, West Jordan, West Valley City. Farther = everything else, including no city.
```

**Check it:**
- Find shows numbered entries under NEAREST: Holy Taco, Carnitas, Asa Ramen with a 4 stamp.
- Tap SALT LAKE: Results shows only Salt Lake places and a "Salt Lake" key with an X.
- Add Quick bite: both filters apply. Flip to Map: still both.
- Tap FARTHER: Denver, Las Vegas, Park City and Cedar City places show.

## Prompt R5: Place page

```
Restyle the Place page. Keep every section, sheet and button behaviour.

TOP: a plate: "Entry 105 · Orem · 1.2 mi" (number, city, distance) above the place name. The plate stays fixed; only the body between it and the action bar scrolls. Back sits top left on its own row above the entry line. Under the plate: "cuisine", then the open-now line.
MOODS: guessed and kept mood keys (rule 6) and an "Edit moods" key.
PICTOGRAMS: a row of small facts, each a 16px accent Lucide icon followed by a 12px ink label, shown only when true:
- Moon "Open late" if hours close at 22 or later.
- CalendarCheck "Takes reservations" if the note mentions reservations, OpenTable, Toast or Resy, but NOT if it says "No reservations".
- MapPinned "N locations" if locs.
Never show pictograms anywhere else in the app.
SECTIONS: section labels WHY I SAVED IT, FROM, ON LISTS, MY VISITS. Each visit is a row with an S stamp on the left, then "27 Nov · Really good" and its dishes in 12px ink-2. "Not been yet." when there are none.
BOTTOM, pinned: Directions and Add to list as keys side by side, then "LOG A VISIT" as the primary button.
```

**Check it:**
- Asa Ramen: teal plate "Entry 105 · Orem · 1.2 mi", three dashed moods, a 4 stamp under MY VISITS.
- Asa Ramen shows no pictograms (its note says "No reservations", and it closes at 9).
- Hide & Seek (after saving it) shows "Open late" and "Takes reservations"; Holy Taco shows
  "2 locations".

## Prompt R6: the rating dial

```
On the log screen, replace the five rating squares with a RATING DIAL. Keep saving, drafts and labels.

LOOK, a stove knob: a 200px square area; a 124px knob centred in it. Its outer ring is fluted: background radial-gradient(circle at 35% 25%, rgba(255,255,255,.7), transparent 60%), repeating-conic-gradient(#E4DDCD 0 5deg, #FFFDF8 5deg 10deg); 1px rule outline, box-shadow 0 6px 0 edge + soft 0 12px 18px shadow. A smooth cap inset 14px (radial-gradient at 38% 30% from #FFFDF8 to #ECE6D8, 1px rule outline). The pointer is a 4x30px rounded accent line on the cap, starting 7px below its top edge. All three turn together.
SCALE (fixed, doesn't turn), 74px from the centre: a tick every 12deg from -120 to 120 (1.5x6px, edge), longer ones at the five stops (2x10px, ink-2); ticks up to the current rating turn accent. Numbers 1 to 5 at -120, -60, 0, 60, 120 degrees (0 = top), 92px out, 14px/800, ink-2; the current one turns accent. Readout under it: the rating label, 21px/800, stretch 85%.

UNRATED: knob points down (180deg), no ticks lit, readout "Turn to rate", Save disabled ("Rate it to save").
DRAG (pointer events, touch-action none, no transition while held): read the finger angle, clamp to -120..120, find the nearest stop S, and show the knob at S + (angle - S) * 0.4, so it sticks near each number and snaps on past halfway. A new stop updates the readout, dips the knob 1.5px for 70ms, and calls navigator.vibrate(8) if available. On release it springs to S: 320ms cubic-bezier(.34,1.4,.64,1).
TAP a number (each a 44px button): spring to it.
ACCESSIBILITY: role="slider", aria-valuemin 1, aria-valuemax 5, aria-valuenow, aria-valuetext "4, Really good"; arrow keys step, Home/End go to 1/5.
Reduced motion: no overshoot.
Editing a visit starts the dial at that visit's rating.
```

**Check it:**
- Open the log for Asa Ramen: the knob points down and Save says "Rate it to save".
- Drag the knob clockwise: the label runs Not again, Meh, Solid, Really good, Obsessed, then it springs to a stop on release.
- Tap 5: it springs to 5; Save enables.
- Tab to the dial and use arrow keys: it steps.

## Prompt R7: log confirm, dishes and Logged

```
Restyle the rest of logging. Keep every behaviour.

CONFIRM: a plate reading "YOU'RE AT" above "ASA RAMEN"; "Yes, log it" primary, "Not here" key, the "Somewhere else?" bar as a search-style field, NEARBY as entry rows.
LOG SCREEN: a plate with the entry line and place name (keep the Change link, in on-accent). Then the Last time line, the dial, Today, mood keys, DISHES (each dish row with Skip it, Fine, Loved as small keys, 10.5px), the note field (card, radius 12), and the save button now reads "STAMP IT" (disabled: "RATE IT TO SAVE").
DISH SHEET: paper sheet, radius 22 top corners, a 36x5 handle; verdict keys; "Add another" key and "Done" primary.
LOGGED: replace the grey dot burst with the L stamp landing in the centre: it starts at scale 1.6 and opacity 0, then goes to scale 1 and opacity 0.92 in 220ms cubic-bezier(.23,1,.32,1), with one navigator.vibrate(8). Below it: "SAVED. FUTURE YOU SAYS THANKS." in screen-title style and a 13px line "Entry 105 now has 2 visits and 4 dishes." (live counts for that place). Buttons: "See it in my guidebook" key, "Done" primary. Reduced motion: the stamp fades in.
```

**Check it:**
- Log Asa Ramen at 5 with one dish: the big stamp lands with a 5 and today's date.
- The line under it counts this place's visits and dishes correctly.
- Cancel with something entered still asks "Keep this draft?" in a paper sheet.

## Prompt R8: Guidebook and Visit

```
Restyle the Guidebook and Visit. Keep sorting, filters, editing and copy.

GUIDEBOOK: title "GUIDEBOOK", the stat strip (visits, dishes, cities; live, and filtered by Cuisine as before), then Newest | Top rated as two keys side by side (the active one filled) and the Cuisine ▾ key. Month names and Top rated buckets are section labels. Each visit is a raised card (radius 12, 10px gap between cards): the entry number on the left (entry-row style, 34px column), the place name (entry-name style) and "27 Nov · Tonkotsu loved, gyoza fine" (dishes joined, verdict lowercased; untagged dishes are just the name), and an M stamp (54px) on the RIGHT in a 64px column. "Today" replaces the date for today's visits.
EMPTY: a 150px dashed accent circle where a stamp would be, "Your first stamp goes here." and a "Log a visit" primary button.
ONE VISIT: keep "One down. Plenty to go."

VISIT: a plate ("Visit · 27 Nov 2026" above the place name). Then an M stamp next to the rating label ("Really good", entry-name style) and "Visit 1 · Orem" (which visit this is at that place). Section WHAT I ATE: each dish with its verdict word on the right, accent for Loved, ink-2 otherwise. Section NOTE. The "Add what you ate" dashed card stays for empty visits. Bottom: "Edit this visit" key and "Go again" primary, side by side.
```

**Check it:**
- Guidebook: the stat strip reads 3, 5, 2, then NOVEMBER with Asa Ramen's 4 stamp.
- Top rated: stamps sit under "5 of 5" and "4 of 5" labels.
- Open the Asa Ramen visit: a medium 4 stamp beside "Really good", Tonkotsu ramen's "Loved" in teal.

## Prompt R9: Lists

```
Restyle Lists. Keep every behaviour, count and sheet.

MY LISTS: title "LISTS", the "5 lists" line in ink-2. Each list is a chapter row: a big chapter number on the left (its position, 1, 2, 3..., 22px, 800, stretch 65%, accent), then a small label "CHAPTER 1 · INSTAGRAM" (11px, 800, uppercase, accent; "MADE HERE" for new lists), the list name in entry-name style, and the live place count on the right in ink-2. "+ New list" is a key under the rows. The empty state copy stays.
LIST: a plate ("Chapter 2 · 5 places" above the list name), then Edit as a key and List | Map as two keys. Places as entry rows (with numbers and stamps). The empty-list copy stays.
EDIT LIST sheet: paper sheet; "Remove" and "+ Add" are small keys; "Added" is a filled key with a Check.
```

**Check it:**
- Lists shows Chapter 1 Instagram Food 89 (90 after the share demo), Chapter 2 Date Night in SLC 5.
- Open Date Night in SLC: a plate "Chapter 2 · 5 places" and numbered entry rows.
- Make "Road trip eats": it gets the next chapter number and "MADE HERE".

## Prompt R10: onboarding and Profile

```
Restyle onboarding and Profile. Keep every step, count and behaviour.

WELCOME (a guidebook cover): full accent background, on-accent text. Small caps line "UTAH COUNTY & BEYOND · 1ST EDITION" (11px, 700, letter-spacing .08em, on-accent). Title "THE PLACES YOU SAVED" (46px, 800, stretch 68%, line 0.92, uppercase). A 56x3px paper rule. Keep the existing sentence under it in #D6E6E4. Buttons: "Bring my saves in" with paper fill and accent label (edge #B9C9C6); "Start from scratch" as an outline key (1px #8FB3B0, on-accent text, no fill).
PICK SOURCES: title "WHERE DO YOUR SAVES LIVE?", rows with the new switches.
PULLING THEM IN: the counter as a 64px number, 800, stretch 65%, accent; each source row gets a 4px accent progress bar on a rule track.
A FEW TO CHECK: each card is a SLIP: a card with radius 4, a 2px dashed ink-2 line along its top edge like a torn page, and the counter "2 of 7" as a section label. "Yes, that's it" is primary.

PROFILE: title "YOU", the stats as a stat strip, MY SOURCES and PREFERENCES as section labels over rows with the new switches. "Start over" and "Yes, delete everything" use danger #A33A2A text; nothing else uses it.
```

**Check it:**
- A fresh load shows a teal cover with tall capitals.
- Pulling them in: a big teal counter, thin teal bars filling.
- The fuzzy-match cards have a dashed top edge.

## Prompt R11: map and Save from Instagram

```
Restyle the Find map and the Instagram share sheet. Keep every behaviour.

MAP: background paper; roads #CFC9BC (I-15 thicker); Utah Lake #D5E3E2; labels ink-2, 11px. Pins: accent MapPin icons. Clusters: accent circles with on-accent bold counts. The selected pin gets a 3px paper ring and a 2px accent ring. The count pill, zoom keys and recentre button are raised keys. The preview card is a raised card (radius 12) with an "Open" primary button.

INSTAGRAM POST: leave it greyscale; it isn't our app.
OUR SHEET: paper, radius 22 top corners, a handle. The found place sits on a SLIP (as in onboarding): a small label "FOUND IT · NEW ENTRY", the name (20px, 700, stretch 80%), "cuisine · city · distance", the guessed mood keys. Then "SAVE" primary, and "Add to a list" and "Add a note" as keys side by side. The fake iOS share tiles stay grey, except "Food Critic", which is an accent tile with a white BookOpen icon.
TOAST after saving: a card with an S stamp holding a Check icon, "Saved. Future you says thanks." and the "in 2.1 s" line in ink-2.
"Already in your places" and the roundup sheet use the same slip and keys.
```

**Check it:**
- Map: teal pins on warm paper, a teal cluster for Salt Lake.
- `#share`: the post is grey; our sheet is paper with a slip and a teal SAVE.
- After saving, the toast shows a small stamp with a check.

---

## Round 2: fixes from the first pass

Found on 2026-11-30 after R1 to R11 ran. Paste these into the current build, in order (F5, the stove knob, and F6, its magnetic stops, were added 2026-12-01). The
original prompts above now include them, so a fresh run doesn't need them.

**F1: gutters and the status bar**
```
Layout fixes on every screen. Change only spacing and backgrounds.

GUTTERS: every screen's content has 16px padding left and right. Titles, section labels, body text, search fields, keys, cards and buttons all sit inside it; nothing touches the frame edge. Full-width bands (plates, the Welcome cover, sheet backgrounds, the tab bar) still run edge to edge, but their text keeps the 16px inset. Stacked cards and keys have 10px gaps.

STATUS BAR: the status bar (9:41 and the Dynamic Island) is transparent and sits on top of the screen. Each screen's own background starts at the very top of the frame, behind it: paper on normal screens; accent on the Welcome cover and on screens that start with a plate, so the teal runs up past the island. Over accent, the status bar text and icons are on-accent. Content starts 68px from the top of the frame (54px status bar plus 14px), set by one shared variable. Sticky headers fill behind the status bar with their own background while scrolling.
```

**F2: the Log tab and the log screen**
```
Fix the Log tab. It sits inside the tab bar like the other three tabs: the bar is 64px tall plus the home-indicator space, and the Log tab is a 40px raised accent key with a white Plus, centred in its slot. Nothing rises above the bar's top line; remove any offset, negative margin or floating position.

The log screen, the Logged screen, onboarding and Save from Instagram are full-screen tasks: hide the tab bar on them. The log screen keeps its Close (X) top left, which returns to the tab you came from, and its STAMP IT button pinned at the bottom above the home indicator. Nothing on the log screen is covered by, or covers, the tab bar.
```

**F3: thumb tabs overlap**
```
The region thumb tabs on Find and Results cover content. Give them their own strip: on these two screens the content column ends 46px from the right edge (30px for the tabs plus the 16px gutter), and that includes the title, Me button, search field, mood and cuisine keys, chip bar and entry rows. The tabs stay pinned to the right edge of the frame (they don't scroll with the list), start below the sticky header and chip bar, and never sit on top of any text or control. Keep their look, colours and filter behaviour exactly as they are.
```

**F4: Guidebook cards, stamps and the cover line**
```
GUIDEBOOK: each visit is a raised card (radius 12) with 10px between cards and 20px above each month or Top rated label. Inside the card: the place name and the date and dishes line on the left, and the M stamp (54px) on the RIGHT, in a 64px column, vertically centred. Nothing else on the Guidebook changes.

WELCOME: the small line "UTAH COUNTY & BEYOND · 1ST EDITION" is on-accent (#F6F4EE), not grey. No grey text anywhere on the teal cover.
```

**F5: the stove knob** (picked 2026-12-01; R6 above now includes it)
```
Restyle the rating dial on the log screen as a stove knob. Change only its look; dragging, tapping numbers, springing, keyboard and Save behaviour stay as they are.

AREA 200px square; knob 124px, centred. The knob's outer ring is fluted: background radial-gradient(circle at 35% 25%, rgba(255,255,255,.7), transparent 60%), repeating-conic-gradient(#E4DDCD 0 5deg, #FFFDF8 5deg 10deg); 1px rule outline, box-shadow 0 6px 0 edge plus a soft 0 12px 18px shadow. A smooth cap inset 14px (radial-gradient at 38% 30% from #FFFDF8 to #ECE6D8, 1px rule outline). Replace the accent bar with a 4x30px rounded accent line on the cap, starting 7px below its top edge. Flutes, cap and line turn together.

SCALE (fixed, doesn't turn), 74px from the centre: a tick every 12deg from -120 to 120 (1.5x6px, edge), longer ones at the five stops (2x10px, ink-2). Ticks up to the current rating turn accent; none are lit when unrated. Move the numbers out to 92px from the centre.

CLICK: each time the rating changes while dragging, the knob dips 1.5px for 70ms, then returns.
```

**F6: magnetic stops** (added 2026-12-01; R6 above now includes it). Applied to the current
build by hand on 2026-12-01, because the Make AI credits ran out after F5 (version 38): in
`src/components/LogScreen.tsx`, `setFromPointer` now calls
`setAngle(ratingAngles[stopIndex] + (clampedAngle - ratingAngles[stopIndex]) * 0.4)` instead of
`setAngle(clampedAngle)`. Don't paste F6 into that build again.
```
Make the rating dial snap magnetically while it's dragged. Change only the drag; the look, tapping numbers, keyboard and Save stay as they are.

While held (no transition): read the finger angle with Math.atan2(dx, -dy), clamp it to -120..120, and find the nearest stop S of -120, -60, 0, 60, 120. Show the knob at S + (angle - S) * 0.4 instead of at the finger angle. Near a number it lags and sticks; once the finger passes the halfway point (30deg from S) the nearest stop changes and the knob jumps to the next number. Each change of S still updates the readout, dips the knob 1.5px and vibrates 8ms.

On release it springs to S as before (320ms cubic-bezier(.34,1.4,.64,1)). Reduced motion: no overshoot.
```

**Check it:**
- Find, Lists, Guidebook and Profile: a clear margin on the left of every title, row and card.
- Welcome and any plate: teal runs up behind 9:41 and the island; the time is light.
- The + sits level inside the tab bar. Tap it: the log screen has no tab bar and nothing is cut off.
- Find and Results: the thumb tabs sit in their own strip; scroll and filter and nothing slides under them.
- Guidebook: separate cards with gaps, stamps on the right.
- Welcome: the top line reads clearly in light text.
- Log: the knob has ridges that visibly turn, a teal line on its cap, and ticks that light up to the rating; each new number gives a small dip. Dragging slowly, it sticks near each number and then jumps to the next.

---

## If Make gets it wrong

**A second accent crept in** (blue links, green success, a red badge):
```
House rule 11 is broken. Replace every colour except the CSS variables paper, card, ink, ink-2, rule, edge, accent, accent-deep, on-accent and danger. The three thumb-tab colours are allowed on the thumb tabs only. Success and links use accent; only destructive actions use danger.
```

**Keys look flat or scale instead of pressing down:**
```
Keys are raised: box-shadow 0 0 0 1px var(--rule), 0 3px 0 var(--edge). On :active and pointer-down they translateY(2px) with box-shadow 0 0 0 1px var(--rule), 0 1px 0 var(--edge), 80ms. Never scale. Use one shared Key component everywhere.
```

**Condensed headings show as normal width:**
```
Archivo must be the variable font with the width axis: load https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap and set font-stretch on titles (75%), numbers (65%), names (90%). If font-stretch is ignored, use font-variation-settings "wdth" 75 instead.
```

**The dial jumps instead of following the finger, or scrolls the page:**
```
While dragging the dial: touch-action none on the dial area, setPointerCapture on pointerdown, compute the angle with Math.atan2(dx, -dy), clamp to -120..120, and set the rotation with no CSS transition. Add the 320ms spring transition back only on release.
```

**Stamps show for places I haven't been to:**
```
A stamp only shows when the place has at least one visit in the store, and it shows the latest visit's rating. Places without visits show nothing in that spot.
```

**Entry numbers change when I filter:**
```
Entry numbers are save order (see R3), computed once when the store loads and stored on the place. Never number by position in the filtered list.
```

**It rebuilt the app and lost earlier screens or behaviour:**
```
This is a restyle. Restore what you removed, then change only styles and the components I named, touching only the files they need.
```

**Thumb tabs still cover keys on Find** (seen 2026-11-30: padding reached the list but not the
toggle or mood grid):
```
On Find home and Results, put every content block (search field, List | Map toggle, mood grid, cuisine and distance keys, sections, entry rows) inside one wrapper with padding-right 46px, so nothing extends under the 30px tab strip. The header band stays full width.
```

**A colour fix reports done but still renders the old colour** (seen 2026-11-30 on the Welcome
edition line):
```
The line "<text>" still renders <colour>. Find the rule that wins (a later class, opacity, or a shared label style) and make its computed colour <hex> at opacity 1.
```
