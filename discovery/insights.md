# Running Insights

> Synthesis, not a diary. Keep it to the 5–10 things you currently believe about your market,
> each with evidence. Revise beliefs in place, and note the date of the last change. Numbers stay
> the same because decisions and specs cite them: merged or parked beliefs keep a stub.

Last reviewed 2026-10-26, after desk research only (run 1: `competitors.md`, `import-sources.md`,
`alternatives.md`). No interviews, no hands-on tests yet, so everything is Hunch.

## How confidence is rated

Each piece of evidence is scored by what kind it is, not just how many people said it:

| Evidence | Points |
|---|---|
| **Did:** a real past story, told before the pitch | 1 |
| **Did (outside research):** a hands-on competitor test, or a competitor's own public statement | 1 |
| **Said:** a stated preference, before the pitch | ½ |
| **Weak:** a reaction after the pitch, a hypothetical, an answer I led, or my own self-test | ¼ |

| Level | Rule |
|---|---|
| **Hunch** | Under 1.5 points, or only one source |
| **Low** | 1.5–3 points |
| **Med** | 3+ points from 3+ people (or sources), with no strong counter-evidence |
| **High** | Med, and it held up when people could choose otherwise (they used the product, came back, or paid) |

Rules for applying it:

- **Interviews alone top out at Med.** High needs behavior with the product.
- **Rate the claim as written.** Keep claims narrow. Anything the claim implies but the evidence
  doesn't show goes on an **Untested** line, not into the rating.
- **Counter-evidence gets its own line** and can hold a belief at Low however many points it has.
- Friends and informal chats score the same as anyone else, but the note should say so.

## Beliefs

### 1. Most of my saved entries are not places yet

Instagram, Pinterest, Notion and Notes entries are a link, an image or free text. Only Google Maps
saves carry a place identity. So every import, from any source, needs a "look up the place, then I
confirm it" step, and that step is the real cost of import (the biggest open risk in CLAUDE.md).

- **Confidence:** Hunch (≈1 point, desk research only)
- **Did (outside research):** Notion export/API docs and Google Maps data format (`import-sources.md`)
- **Weak:** what Instagram and Pinterest exports actually contain is unverified
- **Against:** none yet
- **Untested:** my own entries. Request the Instagram, Pinterest and Google Takeout exports and open the real files.

### 2. A web app alone can't take shares from the iPhone share sheet

An iOS PWA can't be a share target, so saving from Instagram in two taps needs a native Share
Extension. A web app would need a workaround (Apple Shortcut, paste box, inbox). Weighs directly on
`decisions/002`.

- **Confidence:** Hunch (≈1 point, one compatibility table)
- **Did (outside research):** firt.dev iOS PWA table, updated 2026-10-13 (`import-sources.md`)
- **Against:** a Shortcut or paste box might be good enough for one user
- **Untested:** whether I'd actually use a workaround or fall back to Notes; not confirmed on WebKit's own status page

### 3. Apps that win capture do it by "share a link, confirm the place"

Mapstr and Corner take a shared Instagram link and turn it into a pin; Corner's reviewers complain
about wrong or missing locations, which is belief 1's lookup problem in a shipped app. Beli
documents no import at all.

- **Confidence:** Hunch (≈1¼ points)
- **Did (outside research):** Mapstr's own page (a marketing claim), Corner's App Store listing (`alternatives.md`); Beli's home page and store listing don't mention import (`competitors.md`)
- **Weak:** reviewer reports of wrong locations; "Beli has no import" rests on a rival's (Crumble's) page
- **Against:** store reviews relayed by Crumble say Beli brings in Google Maps pins as want-to-try
- **Untested:** accuracy of any of them; nobody has used them yet. The Beli script's Task 0 tests Beli.

### 4. No alternative records visits by dish

Beli ranks places; no alternative found keeps a record per visit with the dishes tried. That's the
"forget the details" pain, and it may be where this app differs most.

- **Confidence:** Hunch (≈½ point)
- **Weak:** absence in desk research only (`alternatives.md`, `competitors.md`)
- **Against:** Beli's App Store listing says "notes and favorite dishes"
- **Untested:** whether Beli keeps one note per place or one per visit (Beli script, task set 3)

### 5. Beli is a mobile, social taste product, not a private memory

Beli is iOS and Android with no web app found. Its core is ranking by comparison plus friends'
scores and taste prediction, with streaks, leaderboards and paid tiers. With few friends on it, a
lot of it may not apply to my "remember and find my own places" job.

- **Confidence:** Hunch (≈1 point)
- **Did (outside research):** Beli's home page and App Store / Play Store listings (`competitors.md`)
- **Untested:** whether it's useful with few friends; whether a web version exists (check beliapp.com logged out)

## Open questions

1. iPhone only, and will anyone else use it? (Native vs web, `decisions/002`)
2. How many saves are in each source, and which one do I add to most?
3. How do I save from Instagram today: bookmark, screenshot, or a message to myself?
4. Is a paste box or Shortcut an acceptable capture step, or does anything slower than the share
   sheet send me back to Notes?
5. Do my entries usually name the restaurant, or just show food and a vibe?
6. When choosing in the moment, do I filter by mood, cuisine, distance or open-now?
