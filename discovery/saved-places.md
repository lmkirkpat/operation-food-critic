# Saved places: the pooled list

Started 2026-10-29, pooled 2026-11-02 (sprint 1, next step 1). Every place I've saved to try,
pulled into one list. This is the real data the first screens have to handle, and the first test
of the biggest open risk: how painful it is to get saved places in. What each source can export
is in `import-sources.md`.

- **The list:** `saved-places.csv`, 106 places, one row each. Columns: name, address, website,
  reservation link, Google star rating, menu link, type of food, Google review count, city, where
  I saved it, notes.
- **Left out:** `saved-places-excluded.csv`, 9 entries (a few cover several places) that were
  closed, couldn't be pinned down, or weren't restaurants.
- Both come from my `Saved_Restaurants.xlsx` (kept out of the repo). Creator handles and a
  friend's name were swapped for roles. Business handles stay.

## Counts per source

| Source          | Places | Notes |
|-----------------|-------:|-------|
| Instagram Food  | 90     | About 104 saved posts behind them; 13 places were saved 2 to 4 times |
| Notion          | 18     | 9 loose notes, plus lists: Date Night in SLC (5), Peruvian (2), one-offs (2) |
| Instagram Dates | 1      | |
| Google Maps     | 1      | Future Date Restaurants list |
| Apple Notes     | 0      | |
| Pinterest       | 0      | |
| **Total**       | **106**| 7 places sit in more than one source, so the sources add up to more than 106 |

**How it was pulled:** an AI assistant went through all my sources and built the spreadsheet in
about 15 minutes (my estimate, 2026-11-02). It also looked up the address, ratings and links for
each place and wrote the notes. I didn't time each source separately. The raw entries weren't kept.

## What this means for the biggest risk

The risk in CLAUDE.md is that getting saved places in is painful enough that I keep using Notes
and Instagram. This pull says:

- **A one-time import is cheap.** With AI doing the work, the backlog of 106 took about 15
  minutes, including resolving each entry to a real place. The app could take a spreadsheet or
  CSV like this one as its first import, and skip building a parser per source for v1.
- **Ongoing capture is still open.** Most new saves happen on Instagram, one at a time. This pull
  says nothing about getting each new save in quickly (the share sheet problem in
  `import-sources.md`). That's where the risk now sits.
- **Notes and Pinterest are out.** I checked (2026-11-03): neither had any restaurants saved. I
  was wrong that they held some. Importing from them can drop off the list.

## What I noticed

- **Way more than I guessed.** 106 places, not about 30. The first screens must handle 100+
  saved places, so search, filters and a map matter early, not later.
- **I didn't know where my saves were.** I was sure Notes and Pinterest held some; a full pull
  showed they held none (I've saved there in the past, not now). Not knowing which app holds
  what is the "spread out, hard to remember" pain itself, seen in my own data.
- **Instagram is the source.** 85% of places came from it. Apple Notes and Pinterest gave
  nothing: I checked, and neither had restaurants saved, though I'd listed both. That shifts the import
  problem toward Instagram, the hardest source in `import-sources.md` (an export entry is a
  link, not a place).
- **Instagram saves are often lists, not places.** Many came from roundup posts: "best bites
  2025", a sandwich list, a brunch guide, a garden restaurants post, a Michelin post, a top-5
  SLC reel. One post can hold 10+ places, so one save does not equal one place.
- **Saved names don't match real names.** At least 7 were saved under a nickname, misspelling
  or tagline ("que lo que dominican food" is KeLoKe, "Brunch Me Hard" is Sunday's Best,
  "Buddha's bakery in PG" is Budda's). Matching a saved entry to a real place needs fuzzy search
  and a person to confirm it.
- **Places change.** 3 show "temporarily closed" and 4 left-out entries closed for good. One
  moved in September 2026, and one location seems to have shut. The list needs a way to mark a
  place closed or moved without losing it.
- **One place, several locations.** 9 places have two or more locations (Dali Crepes, Holy
  Taco, Sol Agave...). The app has to decide whether a saved place is the brand or one address.
- **Not everything is a fixed restaurant.** A pop-up with no address (Uncle Boggy's), a weekend
  brunch inside a hotel, food trucks, farm markets. Left out: a festival, a mountaintop event, a
  drive-in movie theater. Date ideas and restaurants got mixed in the same Notion pages.
- **Mostly local, some travel.** 96 in Utah (52 in Salt Lake City), 8 in Colorado, 1 in Nevada.
  The out-of-state ones are the "for a trip" use case.
- **Notes give the context.** About 40% of rows have a note ("no reservations, Google
  waitlist", "cash only", "books up far ahead", "recommended by a friend"). That's the "details
  I want to remember" from CLAUDE.md, before I've even been.
