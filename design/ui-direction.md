# UI direction: Travel Guide

Chosen by the builder on 2026-11-30, after two rounds of HTML sketches (the round-2 proposal
is the artifact "Food Critic Synthesis"; local copy `.mockups/redesign-synthesis.html`,
gitignored). This file is the visual spec. Screens, flows and behaviour stay as in
`mockups/sprint-3/flow-map.md`; this only says how they look and feel. The staged Figma Make
prompts that apply it are in `mockups/sprint-3/figma-make/restyle-prompts.md`.

## The idea in one line

The app is a well-thumbed city guidebook you are writing yourself: numbered entries on calm
paper, thumb tabs for the regions, a stamp for every visit, and controls you can press and turn.

## Where it came from

| Kept | From | Why |
|---|---|---|
| Find as numbered entries (no photo cards), Guidebook as a stat strip plus visits by month | Round 1, A "Field Guide" | Easy to understand; won't get annoying or boring over time |
| Raised keys that press in, the rating dial | Round 1, B "Tactile" | The feel is where the play lives |
| Paper, condensed headings, thumb tabs, chapters, stamps | Round 2, "Travel Guide" | Closest to A, and the region tabs help "where was that place?" |
| Pictograms for place facts | Round 2, "Red Guide" | Fast to scan, but only where the facts are fixed |
| Words for ratings in the moment | Round 2, "House Menu" | Readable, accessible, keeps the rating labels' fun |

Rejected: loud colour-drenched grounds (B's orange was "a definite no"), photo-card feeds,
receipts (round 1, C), serif-led menu styling (round 2, House Menu).

## Tokens

### Colour

One accent. It is spent only on: the active key or pick, the dial pointer, the primary button,
entry numbers, section labels, stamps, and the active tab.

| Token | Hex | Use |
|---|---|---|
| `paper` | `#F6F4EE` | App background |
| `card` | `#FFFDF8` | Keys, cards, sheets, search field |
| `ink` | `#1C2733` | Text, icons |
| `ink-2` | `#5F6872` | Secondary text, inactive tabs |
| `rule` | `#DCD8CE` | Hairlines between entries, key outlines |
| `edge` | `#CDC7B8` | The 3px "raised" edge under keys |
| `accent` | `#1D6470` | Deep teal (see the list above) |
| `accent-deep` | `#11434B` | The raised edge under accent keys and the primary button |
| `on-accent` | `#F6F4EE` | Text on accent |
| `danger` | `#A33A2A` | Destructive actions only ("Yes, delete everything") |

Thumb tab colours, used on the region tabs and nowhere else: Utah County `#1D6470` (the
accent), Salt Lake `#8F6A1C` (gold), Farther `#6D5A8C` (plum). White labels pass 4.5:1 on all
three. One grey family (warm), never cool greys.

### Type

Archivo from Google Fonts, the variable version with the width axis
(`Archivo:wdth,wght@62..125,400..900`). One family for everything.

| Style | Size / weight | Width | Case | Colour |
|---|---|---|---|---|
| Screen title | 32 / 800, line 0.95 | 75% | Upper | accent |
| Entry name | 15.5 / 700 | 90% | As written | ink |
| Entry number | 18 / 800 | 65% | Digits | accent |
| Section label | 12 / 800 | 85% | Upper | accent |
| Body | 14 / 400, line 1.45 | 100% | Sentence | ink |
| Small | 12 / 400 | 100% | Sentence | ink-2 |
| Stat number | 22 / 800 | 70% | Digits | ink |
| Dial readout | 21 / 800 | 85% | Sentence | ink |
| Button | 16 / 800 | 85% | Upper | per button |

Nothing below 12px except tab-bar labels (10.5px) and thumb tabs (11px bold). Emphasis
stays in the family: weight or width, never a second typeface.

### Shape and depth

- Radius rule: **keys and chips 10, cards and the stat strip 12, buttons 14, sheets 22 (top
  corners), stamps round.** No pills, no other radii.
- Raised key: `card` fill, 1px `rule` outline, 3px solid `edge` below
  (`box-shadow: 0 0 0 1px rule, 0 3px 0 edge`).
- Pressed (on press-in, 80ms): moves down 2px, the edge shrinks to 1px. No scale.
- Active key: `accent` fill, `on-accent` label, 3px `accent-deep` edge, a small Check icon
  when it's a pick.
- Primary button: 48 to 52px tall, `accent` fill, 4px `accent-deep` edge, presses down 3px.
- No drop shadows except sheets (a soft upward shadow) and the dial knob.

### Layout

- **16px side gutters on every screen.** Text, cards, keys and buttons never touch the frame
  edge. Full-width bands (plates, the Welcome cover, the tab bar) run edge to edge, but their
  text keeps the 16px inset.
- Stacked cards and keys: 10px apart; 20px above a section label.
- **Back is top left,** on its own row above the entry line and title: ChevronLeft plus "Back",
  44px tap area, `on-accent` on plates and `accent` on paper. Never on the right.
- **Backgrounds run behind the status bar.** The status bar is transparent; each screen's
  background (or a plate's accent) starts at the top of the frame, above the Dynamic Island.
  Over accent, status bar text is `on-accent`. Content starts 68px from the top of the frame (the 54px status bar plus 14px), on every
  screen, from one shared top-inset value.
- Screens with thumb tabs keep a 30px strip on the right for them: the content column ends
  46px from the edge, and the tabs start below the chip bar.

### Icons

lucide-react, 2px stroke, 20px in the tab bar, 14 to 16px in keys. Never emoji or Unicode
symbols as icons.

## Marking system: stamps, pictograms, words

Each of the three has one job.

1. **Stamp = your rating.** Wherever your own rating shows: Find and Results rows, list rows,
   the place page's visits, the Guidebook, the Visit page. Only places you've been get one, so a
   list of 106 stays mostly quiet. A place with several visits shows the latest rating.
   - S (rows): 28px circle, 2px `accent` border, number 11px/800, rotated -12°.
   - M (Visit page): 54px, 3px border, number 22px.
   - L (Logged screen): 150px, double 5px border, place name, the number at 44px, the date.
   - Stamps sit at 92% opacity with `mix-blend-mode: multiply` so they read as ink on paper.
   - Accessible name: "Rated 4 of 5, Really good".
2. **Pictograms = fixed facts about a place**, on the Place page only, each with a short label
   beside it (so nothing has to be learned): Open late (Moon; closes at 10 PM or later), Takes
   reservations (CalendarCheck; the note mentions reservations, OpenTable, Toast or Resy, and
   doesn't say "No reservations"),
   N locations (MapPinned; has `locs`). Never in list rows, never for moods.
3. **Words = the judgement in the moment.** The dial readout ("Really good"), the Visit page
   next to the M stamp, and every stamp's accessible name. Labels come from `ratingLabels`:
   Not again, Meh, Solid, Really good, Obsessed.

## Components

| Component | Spec |
|---|---|
| **Entry row** | Grid: number (30px column) · name over "cuisine · city" and the note (one line, ellipsis) · distance and S stamp on the right. Hairline `rule` between rows. Whole row is the tap target, 44px minimum. Closed places at 50% opacity with "Temporarily closed". |
| **Entry number** | Save order, three digits: 001 is the oldest save. Stable: it never changes with filters or sorting, so "number 104" keeps meaning Holy Taco. The demo data has no save dates, so the prototype uses a fixed stand-in order (a hash of each id, with the recent saves last); a real import should use real save dates. Places saved in the app get the next number. Shown on entry rows, Guidebook cards, the Place and Log plates, and the Logged line. |
| **Thumb tabs** | Three tabs pinned to the right edge of Find and Results, below the header: Utah County, Salt Lake, Farther. 22px wide, vertical text, rounded on the left only. Tapping one sets a Region filter (shown as an active key in the chip bar: "Salt Lake" with an X icon); tapping it again clears it. |
| **Key / chip** | Raised key as above, 32px tall in chip bars, label 12px/600. Guessed moods: no fill, 1.5px dashed `ink-2` outline, Sparkles icon (house rule 6, unchanged). |
| **Stat strip** | One raised card split in three: number over label ("3 visits", "5 dishes", "2 cities"). |
| **Plate** | Full-width `accent` band at the top of the Place, Log and Visit screens: small line ("Entry 105 · Orem · 1.2 mi") over the place name as a screen title in `on-accent`. |
| **Slip** | A card with a dashed top edge, like a tear-out page: used for onboarding's fuzzy-match cards and the Instagram share sheet. |
| **Rating dial** | See below. |
| **Sheet** | `paper` background, 22px top corners, a 36×5 handle, dimmed backdrop; closes only on the backdrop or a button (house rule 2). |
| **Switch** | Track `accent` when on, `card` with a 1.5px `ink-2` outline when off; knob `card` with a 2px `edge` underside. |
| **Tab bar** | `paper`, top hairline. Inactive `ink-2`, active `accent` and bold. The Log tab is a 40px raised `accent` key with a Plus, centred in its slot; nothing rises above the bar. Hidden on full-screen tasks: log, Logged, onboarding, Save from Instagram. |

### The rating dial

Replaces the five square buttons on the log screen. A stove knob: the ridges make the turn
visible and invite a grip (picked 2026-12-01 from six options, `.mockups/knob-options.html`).

- **Area:** 200px square. The knob is 124px, centred.
- **Grip:** the knob's outer ring is fluted: `repeating-conic-gradient` of `#E4DDCD` and `card`
  in 5deg bands, under a soft white highlight at 35% 25%. Outline 1px `rule`, 6px `edge` below,
  plus a soft 0 12px 18px shadow. The flutes turn with the knob, so the turn is always visible.
- **Cap:** a smooth disc inset 14px on the knob (radial highlight `card` to `#ECE6D8`, 1px `rule`
  outline, a small inner shadow at the bottom). On it, the pointer: a 4×30px `accent` line,
  rounded, from 7px inside the cap's top edge toward the centre, like an engraved stove mark.
- **Scale:** a printed ring of ticks, fixed (it doesn't turn), 74px from the centre: a minor tick
  every 12° from -120° to 120° (1.5×6px, `edge`) and a major tick at each stop (2×10px, `ink-2`).
  Ticks up to the current rating turn `accent`. The numbers 1 to 5 sit 92px out, at -120°,
  -60°, 0°, 60°, 120°.
- **Unrated:** the knob points straight down (180°), no ticks lit, the numbers are `ink-2`, and
  the readout says "Turn to rate". Save stays disabled ("Rate it to save").
- **Drag, with magnetic stops:** no animation while held, clamped to the ±120° arc. The knob
  doesn't follow the finger exactly: it's pulled toward the nearest stop, showing
  `stop + (finger − stop) × 0.4`. So near a number it lags and sticks, and when the finger
  crosses the halfway point between two numbers (30° from each) it jumps to the next one. That
  jump is the snap. Crossing into a new stop's range (±30° around it) ticks: the readout updates, the
  number and the ticks up to it turn `accent`, the knob dips 1.5px for 70ms (a click you can
  see), and the phone vibrates for 8ms where supported.
- **Release or tap a number:** springs to that stop (320ms, `cubic-bezier(.34,1.4,.64,1)`,
  a small overshoot).
- **Keyboard and screen readers:** `role="slider"`, value 1 to 5, `aria-valuetext` "4, Really
  good"; arrow keys step, Home and End jump to 1 and 5. Each number is also a 44px button.
- Reduced motion: no overshoot; it snaps.

## Screens

The same screens and copy as `flow-map.md` and the Make build. What changes visually:

| Screen | Look |
|---|---|
| **Welcome** | A guidebook cover: full `accent` background, "UTAH COUNTY & BEYOND · 1ST EDITION" in small caps in `on-accent` (no grey on teal), the title "THE PLACES YOU SAVED" at 46px, 68% width, a short paper-coloured rule, the line "Instagram, Notion, Google Maps. One guide, written by you." Buttons: "Bring my saves in" (paper fill, accent label) and "Start from scratch" (outline). |
| **Pick sources** | Rows with switches; the screen title "WHERE DO YOUR SAVES LIVE?" |
| **Pulling them in** | The counter as a huge Archivo number (64px, 65% width, accent); per-source rows below with a thin accent progress bar. |
| **A few to check** | Each fuzzy match on a slip; "Yes, that's it" is the primary button. |
| **Find** | Title "FIND", search, a row of mood keys under the label "WHAT DO I FEEL LIKE?", cuisine keys, then "NEAREST" as entry rows (all places, nearest first). Thumb tabs on the right. Recently saved stays, as entry rows. |
| **Results** | Header and chip bar as built, restyled as keys; rows are entry rows; thumb tabs stay. |
| **Find map** | `paper` ground, roads `#CFC9BC`, Utah Lake `#D5E3E2`, labels `ink-2`. Pins are `accent` MapPins; clusters are `accent` circles with `on-accent` counts; the selected pin gets a 3px `paper` ring and a 2px `accent` ring. The preview card is a raised card. |
| **Place** | Plate, fixed at the top (only the body scrolls, between the plate and the pinned action bar); guessed mood keys and "Edit moods"; the pictogram row with labels; "WHY I SAVED IT", "FROM", "ON LISTS", "MY VISITS" (each visit with an S stamp). Bottom: Directions and Add to list as keys side by side, "LOG A VISIT" primary. |
| **Log: confirm** | Plate reading "YOU'RE AT" over "ASA RAMEN"; "Yes, log it" primary, "Not here" key, then nearby entry rows. |
| **Log** | Plate; "Last time" line; the dial; the readout; Today row; mood keys; dishes with Skip it · Fine · Loved as small keys; note; "STAMP IT" primary (disabled reads "RATE IT TO SAVE"). |
| **Logged** | The L stamp lands (scale 1.6 → 1, fade in, 220ms ease-out, one 8ms vibration), then "SAVED. FUTURE YOU SAYS THANKS." as a screen title and a small line "Entry 105 now has 2 visits and 4 dishes." Buttons: "See it in my guidebook" (key), "Done" (primary). |
| **Guidebook** | Title "GUIDEBOOK", the stat strip, Newest | Top rated as two keys, "Cuisine ▾" key; month section labels; each visit as a raised card (10px apart): entry number on the left, place name and "27 Nov · Tonkotsu loved, gyoza fine" on the left, an M stamp (54px) on the right in a 64px column. |
| **Guidebook, empty** | A dashed 150px circle where the stamp would go: "Your first stamp goes here." with "Log a visit". |
| **Visit** | Plate ("Visit · 27 Nov 2026" over the name); the M stamp beside "Really good" and "Visit 1 · Orem"; "WHAT I ATE" with the verdict word in `accent` for Loved and `ink-2` otherwise; "NOTE". Bottom: "Edit this visit" key, "Go again" primary. |
| **My lists** | Title "LISTS"; each list as a chapter: number (1, 2, 3...), "CHAPTER 1 · INSTAGRAM" small label, the list name, the count on the right. "+ New list" key. |
| **List** | Plate with the list name and "Chapter 2 · 5 places"; entry rows. |
| **Profile** | Title "YOU"; the stat strip; sources and preferences as rows with switches; "Start over" in `danger`. |
| **Save from Instagram** | The placeholder post stays greyscale (it isn't our app). Our sheet: a slip with "FOUND IT · NEW ENTRY", the place name, "Speakeasy · Salt Lake City · 42 mi", guessed mood keys, then "SAVE" primary, "Add to a list" and "Add a note" as keys. The toast after saving: a small S-size stamp with a Check, "Saved. Future you says thanks." |

## Motion

Frequency first (from the ui-taste craft rules): tabs and back never animate beyond the
platform default; keys press in 80ms; sheets slide 280ms ease-out and leave faster (200ms);
only two moments get delight: the dial's spring and the Logged stamp. Everything collapses to
fades under `prefers-reduced-motion`.

## Pre-flight before calling a screen done

Count, don't judge:

- Accent hues: exactly 1 (teal). Thumb tab colours appear only on thumb tabs.
- Radii: only 10, 12, 14, 22 and round.
- Emoji in UI: 0. Gradients: only the dial knob (its highlight and flutes).
- One label per intent ("Log a visit" everywhere, not "Add a visit" on one screen).
- Every rating mark has its words as the accessible name.
- Text contrast 4.5:1 or better, including `ink-2` on `paper` and white on each thumb tab.
- Left gutter on every screen: 16px. Nothing overlaps the thumb tabs or the tab bar.
- Stamps sit on the right on every screen that lists places or visits.

## Open questions

- Does the dial beat five plain buttons on speed on a real phone? Time both in the peer test
  (`flow-map.md` promises a 4-tap rating-only log).
- Do thumb tabs earn their space with 50 of 106 places in Salt Lake City? If Salt Lake swamps
  the others, split it (Downtown, Valley) rather than add more colours.
- The stamp texture: plain circles for the prototype; a real inked edge (an SVG turbulence
  filter or a drawn asset) for the real app.
