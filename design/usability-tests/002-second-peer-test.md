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

Revision 1, built and live 2026-12-10 as tag `prototype-deploy-2` at the same link. Plan and
checklists: `design/mockups/sprint-3/revision-1.md`. Every checklist item was checked on screen
in Chrome, in Demo and Real.

1. **The map is easy to find** (both modes). Source: 3:22. A "Your places on a map" card sits on
   Find's home above the moods, with the count and the nearest distance, and opens the map with
   every place. The List / Map switch on results is now 44 px tall.
2. **The import only claims what happened** (both modes). Source: 3:44 to 4:48. A source is
   connected only if it was ticked in onboarding; Start from scratch connects nothing. The sources
   screen now opens with "We pull in the places, sort them by mood and distance, and keep your
   notes. Nothing's posted anywhere.", and each source says what comes in. Real mode's starting
   places still show Instagram, Notion and Google Maps connected, because they really came from
   there.
3. **An empty app can add a real restaurant** (both modes). Source: 1:31, 2:59. "Add a place"
   searches real restaurants on OpenStreetMap ("del taco orem" finds both Orem Del Tacos with
   addresses). The pick lands with its city, a distance and Directions. The same search is
   reachable from Find's "Search everywhere" and from a list's Edit sheet, which adds the new
   place to that list. With no results or no connection, you can add it by name.

4. **Search everywhere works the same in every place search** (both modes; R4, tag
   `prototype-deploy-3`). The builder extended fix 3 to the whole app. Find, the Log tab,
   a list's Edit sheet, onboarding's "Pick another place" and the share demo's "Pick another
   place" all end with the same "Search everywhere" row. One tap shows real results, and the
   pick carries on where the search started. While checking it, the cockpit found that Find's
   Results screen had no search box, so typing on Find's home lost everything after the first
   letter. That bug dated from the peer-tested build. It's fixed, and the row on the map view
   now sits above the map.

5. **Search finds restaurants as you type, nearest first** (both modes; R5, tag
   `prototype-deploy-4`). The builder's call after trying R4: a town name opened a
   "restaurant" named after the town, and stores or schools could be saved as restaurants.
   Now every place search shows up to 5 real restaurants as you type, under the saved matches
   (2 on the map view, so the map stays on screen). A town or state shows restaurants there
   ("provo" → Restaurants in Provo). Stores, schools and airports never show ("walmart" offers
   only "Add it by name"). Results run nearest first ("del ta" → the Orem Del Taco at 0.4 mi).
   Typing uses Photon, since Nominatim's policy rules out search-as-you-type. A closer look at
   search providers is noted for the stack decision.

**Not changing yet:**

- A skippable tour or a home page (2:19 to 2:49): one person, and they also called Find "basically
  the home page". Wait for test 001.
- Friends (3:06): out of scope for a me-first app; a Beli comparison point.
- Import cost per user (4:18): real, but it belongs to the stack decision (`decisions/003`).

**Left open from the revision:**

- Find's home now has both the List / Map switch and the map card, two ways to do the same thing.
  Removing the switch would change Demo beyond the plan, so it's a call for the next round.
- A first place added from scratch is labelled "Entry 106", not "Entry 1". That's on purpose in
  the code: numbers never reuse the seed data's, so a later import can't collide. It reads oddly,
  though.
- Opening Demo straight to `#find` skips onboarding but loads all the places, and Profile then
  shows no sources connected.
