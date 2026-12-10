# Usability test: [date of the test]

**Who:** [role or description, not a name; e.g. "MSB 341 classmate, not my Sprint 6 partner"]
**Task I gave them:** the tasks below. [Edit to match what you actually sent them.]

## What they tested

- **Prototype:** the Vercel deploy of `prototypes/sprint-3-make/`, git tag `prototype-deploy-1`
  (`629e8cd`), deployed 2026-12-10. It's the build from test 001 (`sprint3-peer-test`) plus the
  Real mode kit, RM0 to RM8b. **Shared changes** (in both modes): Directions open Maps, real dish
  photos, search finds dishes and notes, installable to the Home Screen, a real street map,
  and Save from a link. **Real mode only:** the device's clock and location, and logs kept on
  their phone.
- **Link:** https://food-critic-prototype.vercel.app (opens in Demo; add `#real` to the end to
  open in Real mode)
- **Mode they used:** [Demo / Real / both]. In Real mode they see my 106 places with their own
  clock and location, so distances only make sense near Utah County.
- **Device:** [phone or laptop; added to the Home Screen or not]
- **Feedback link:** [paste when it arrives]
- **Compare with:** `001-msb341-peer-test.md` (the Make site, Demo only).

**Tasks (about 10 to 15 minutes).** Tasks 1 to 6 are the same as in test 001, so the two tests can
be compared. Tasks 7 to 9 cover what's new.

1. "You've got restaurants saved all over the place. Get them into the app." (onboarding; Demo)
2. "You can't remember the name of the ramen place you saved. Find it." (search)
3. "It's Friday, you want somewhere cozy for a date. Find one." (mood, or Lists › Date Night in
   SLC; which did they pick?)
4. "You just ate at Asa Ramen. Log it: you loved the tonkotsu, the gyoza were fine." (log a visit)
5. "Next month: what did you have at Asa Ramen?" (guidebook, or search "tonkotsu" now that
   search finds dishes; which did they use?)
6. "You see a post about a restaurant on Instagram. Save it." (now Save from a link on Find:
   paste the post's link or caption)
7. "Show me the saved places near you on a map, and get directions to one." (street map,
   Directions opening Maps)
8. "Put the app on your Home Screen." (install; on a phone only)
9. [Real mode only] "Switch to Real mode in Profile and log somewhere you've actually eaten."
   (mode switch, real clock and location, logs saved after a reload)

## What I expect, written before the feedback

Write these before reading the feedback, and before test 001's feedback if you can, so neither
test colours the other. Each one names what would show you're wrong.

[Claude's starting list, from what changed since test 001. Keep, cut or replace each one.]

1. **Save from a link is slower than Instagram's own save button**, the biggest open risk in
   `CLAUDE.md`. Copying a link, switching apps, finding the key and pasting will feel like a
   chore. *Wrong if:* they do it without help and call it quick.
2. **The street map is the most-used new thing.** They'll reach for it on their own during
   tasks 2 and 3, not only in task 7. *Wrong if:* they only open it when task 7 asks.
3. **Demo vs Real confuses them** (if they use Real): they won't get why the places are mine,
   or why everything is far away. *Wrong if:* the mode switch never comes up.
4. **Dish search goes unnoticed.** In task 5 they'll go to the Guidebook, not search.
   *Wrong if:* they type a dish name into search.
5. **The Home Screen icon makes it feel like a real app**, and their feedback is about the app
   more than the prototype. *Wrong if:* they skip installing it, or it changes nothing.

## What they did

[Step by step, per task. Where did they pause? What did they tap that you didn't expect? What
did they say? Mark each point as **Did** (seen or described doing) or **Said** (opinion). Note
the mode for each point if they used both.]

## Where they got stuck

## Same tasks, two tests

| Task | Test 001 (Make site, Demo) | Test 002 (Vercel, mode: ) |
|---|---|---|
| 1 Onboarding | | |
| 2 Find by name | | |
| 3 Cozy date spot | | |
| 4 Log a visit | | |
| 5 Look back | | |
| 6 Save from Instagram | | |

## How my guesses did

| # | Guess | Right / wrong / no signal | Evidence |
|---|---|---|---|
| 1 | Save from a link is slower than Instagram's save | | |
| 2 | Street map is the most-used new thing | | |
| 3 | Demo vs Real confuses them | | |
| 4 | Dish search goes unnoticed | | |
| 5 | Home Screen icon makes it feel real | | |

## What I am changing because of this

[Each change, the finding it comes from (001, 002 or both), and whether it applies to Demo,
Real or both. Findings seen in both tests come first. If nothing changes for a finding, say so
and why.]
