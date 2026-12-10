# Usability test: 2026-12-10

**Who:** MSB 341 classmate (not my Sprint 6 partner from test 001), on a laptop browser.
**Task I gave them:** none. The course assignment has the tester open the app cold and poke around,
talking out loud, with no script or task list. They recorded it on Loom (about 4 min 48 s).

## What they tested

- **Prototype:** the Vercel deploy of `prototypes/sprint-3-make/`, git tag `prototype-deploy-1`
  (`629e8cd`), deployed 2026-12-10. It's the build from test 001 (`sprint3-peer-test`) plus the
  Real mode kit, RM0 to RM8b. **Shared changes** (in both modes): Directions open Maps, real dish
  photos, search finds dishes and notes, installable to the Home Screen, a real street map
  (Find's List / Map toggle), and Save from a link. **Real mode only:** the device's clock and
  location, and logs kept on the device.
- **Link:** https://food-critic-prototype.vercel.app (opens in Demo; `#real` opens Real mode)
- **Mode they used:** Demo, as far as the transcript shows (the default; they never mention
  Profile or modes).
- **Recording:** https://www.loom.com/share/a1af6776b9f34437b123cc0f8b0cfbcd
- **Compare with:** `001-msb341-peer-test.md` (the Make site, Demo only), when it comes back.
- **Source for this write-up:** Loom's transcript only, read 2026-12-10. The video wasn't watched
  frame by frame, so taps they didn't say out loud are missing. [Watch it once and add anything
  the transcript misses.]

## What they did

Times are from the recording. **Did** = seen or described doing; **Said** = opinion.

1. **0:01 Welcome.** Read the pitch. **Did:** chose "Start from scratch", not "Bring my saves in",
   because they didn't know what my saves were. So they skipped the import and the 106 places.
2. **0:20 Added a place and logged it.** **Did:** added Del Taco, logged a visit, went through the
   rating ("meh, solid, really good, obsessed"), added a dish (taco, "fine"), noticed they could
   add a photo, stamped it, and opened it in the Guidebook. No hesitation anywhere in the log flow.
3. **1:00 Find and Lists.** **Did:** saw "Top rated" and cuisines and expected filters there.
   Opened Lists, asked what a list is for, then answered themselves (date night spots).
   **Said:** "I get it. Nice."
4. **1:18 Tried to add a place to a list.** **Did:** looked for a new place to add and found
   nothing. **Said** they couldn't find one and had to "make the places myself". In from-scratch
   there's nothing to pick, and nothing says where new places come from.
5. **1:59 Guidebook, then Find.** **Said:** Guidebook is "pretty cool"; Find is "basically the
   home page". Lots of features to try.
6. **2:19 to 4:48 Wrap-up, all Said:**
   - Liked: the UI ("really intuitive, pretty simple and straightforward"), and that it feels
     personal.
   - Wants a **home page** that guides you and has everything in one place; Find comes close.
   - Wants an **optional, skippable onboarding tour** of what the app does.
   - Wants a **map** with suggested places and distances, "like a built-in Google Maps", and to
     **search Google Maps** to add places.
   - Wants to **see friends** in the app.
   - **Import:** at 3:44 they went back to look and saw it said Instagram was connected, though
     they didn't think they'd connected it. Not sure it imports anything; suggests making sure the
     import really works, and **explaining why you'd connect Instagram or Notion** and what you
     get from it.
   - Suggests working out what imports would cost per user in API calls.

## Where they got stuck

- **Adding a place with nothing saved (1:31).** From scratch, there was no way to find a new
  restaurant. They decided they'd have to make every place by hand.
- **What the import does (3:44 to 4:48).** The demo says Instagram is connected without them doing
  anything, which made them doubt the import, and nothing says what connecting gets you.
- **The map, by not finding it.** They asked for a map with distances, which Find already has
  behind the List / Map toggle. They never found it.

## How my guesses did

Claude drafted these guesses before the recording came in, and they assumed a scripted test with
tasks 6 to 9. Lance hadn't reviewed them. With no script, most of them got no signal.

| # | Guess | Result | Evidence |
|---|---|---|---|
| 1 | Save from a link is slower than Instagram's save | No signal | Never found or used it |
| 2 | Street map is the most-used new thing | **Wrong** | Never found it; asked for a map at 3:22 |
| 3 | Demo vs Real confuses them | No signal | Never opened Profile |
| 4 | Dish search goes unnoticed | No signal (fits) | Never searched |
| 5 | Home Screen icon makes it feel real | No signal | Laptop, didn't install |

**What I learned about guessing:** the new features only help if someone finds them without being
told to look. Three of the six things that changed since test 001 (the map, Save from a link, dish
search) never came up in an open session.

## What I am changing because of this

[Draft for Lance to decide on. Each one says where it comes from and whether it's Demo, Real or
both. The revision round is the next sprint's work.]

1. **Make the map easy to find** (both modes). The tester asked for a map that already exists.
   Options: open the map as a strong default on Find, or make the toggle much more obvious. Source:
   3:22.
2. **From scratch, offer a way to add a real place** (both modes). Make "Search everywhere" or
   "Save from a link" the obvious first action on the empty Find and the list's "Add a place".
   This is the same need as the "search Google Maps" ask at 2:59. Source: 1:31, 2:59.
3. **Explain the import before asking for it** (onboarding, Demo). Say what each source gets you
   ("your 90 Instagram saves, sorted by mood and distance"), and don't show a source as connected
   unless the user picked it. Source: 3:44 to 4:48.
4. **Consider a skippable tour or a home page** that points at Find, Lists, Log and Guidebook.
   Wait for test 001 before deciding: one person asked for it, and Find may already be the home
   page they want. Source: 2:19 to 2:49.
5. **Not changing:** friends (2026-12-10). It's out of scope for a me-first app; note it as a
   Beli comparison point. Import cost per user (4:18): real, but it belongs to the stack decision
   (`decisions/003`), not the prototype.
