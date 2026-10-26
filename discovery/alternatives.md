# Alternatives to Beli and to the builder's current lists

Written 2026-10-26 (researcher B, parallel run 1). Beli is covered in `competitors.md` by
another researcher. Evidence here is desk research (store listings, vendor pages, news).
Nothing was installed or used hands-on, so it is **Did (outside research)** only where it is
the vendor's own statement, and **Weak** where it comes from third-party summaries. Store
listings change often; dates are fetch dates.

## Comparison

| | The Infatuation | Yelp Collections | Google Maps saved lists | Apple Maps Guides | Mapstr | Corner |
|---|---|---|---|---|---|---|
| **How saving works** | Account saves reviews into intent lists ("Want To Go", "Favorites"), plus a Hit List of guide restaurants (store listing and a 2023 design critique, secondary) | Flag icon on a listing, then pick a collection. Private by default, can be made public (2018-2022 press, secondary) | Save a place into a list (Favorites, Want to go, custom). Shared lists can have collaborators (Google Help, "Create a list of places") | Add to Guides from a place card. Favorites guide always exists (Apple Support, iPhone guide) | Save from search or from a share. Instagram reels, carousels, TikTok videos and web pages: app "detects the places mentioned" and you pick (Mapstr page, marketing claim) | Share a TikTok or Instagram link to the app and it becomes a pin. Build lists, follow friends (App Store listing) |
| **Import** | None found | None found | Takeout CSV out; Maps lists as import target for other apps (Mapstr takes them) | Guides can be shared via AirDrop or link. No import found | Imports Google Maps lists, CSV and KML per its marketing; social imports free per its page | None stated. A reviewer asked for sync with other apps (secondary) |
| **Find in the moment** | Map and list views, nearby search, filters for cuisine, neighborhood and "Perfect For" (e.g. Late Night Eats). 40+ cities. Strong on curated picks, not on your own saves | Search and filters on the main app. Collections are a bookmark list, not a mood filter (weak evidence) | Saved places show on the map, labeled. Nearby and open-now search are Maps features. Tags or moods for your own saves: none confirmed | Guides show on map, sort by name, distance or date added (secondary). No mood filter found | Your places on a map, with tags you create, suggested from existing tags | Personal map plus lists. Recommendation engine learns from saves (store listing) |
| **Visit and dish notes** | Reviews are the editors', not yours. Saved items have no confirmed personal note | A 2018 article says collections can hold notes per business. Not confirmed for the current app | List entries can carry notes (Takeout CSV has a note column). No dish-level structure | Not found | Notes and tags per place, per marketing. Dish-level: not confirmed | Reviews and lists, with reports of reviews disappearing or failing to sync (reviewers, secondary) |
| **Platform** | iOS and Android, web | iOS, Android, web | iOS, Android, web | Apple devices only (iOS, macOS) | iOS and Android. Free tier reportedly about 300 saves, paid tier around $80 a year (one App Store review, unverified) | iPhone only, iOS 17+, free (App Store listing, fetched 2026-10-26) |

## What each is good at, narrowly

- **The Infatuation** is a curated guide, not a personal place store. It is the benchmark for
  "find something for this occasion" (Perfect For tags). Its saves are an afterthought.
- **Yelp** has the most reviews but the weakest personal-list identity. I found no current
  official help page for collections, so this column is mostly press.
- **Google Maps** is where a place identity is cleanest and where the builder will probably
  end up pointing the lookup. It already does "pool and find on a map", but with no dish
  or visit structure and no way to ask for "ramen, cheap, tonight".
- **Apple Maps Guides** are share-friendly and free, but I found no filter beyond sort and
  no notes.
- **Mapstr** is the closest to the builder's *capture* pain: share from Instagram, detect the
  place, pick tags. It is also the one with a reported save cap and a paid tier.
- **Corner** is the closest to the builder's *social-save* pain and is the only one found with
  a share-to-pin path as the headline. Reviewer complaints name wrong or missing locations,
  which is the place-resolution problem from `import-sources.md` showing up in a shipped app.

## Other list apps seen, not assessed

Two other apps surfaced in search that also save places from social media. One is named Punkt AI and one "Places: Save & Organize". The "Go There" app claims
Instagram direct-message auto-save. I did not read their listings. If capture from Instagram is
the decision, those are the next three to look at.

## What to copy / skip, mapped to the builder's pains

### Scattered saves (Notes, Notion, Instagram, Pinterest)

- **Copy:** Mapstr and Google Maps accept bulk imports (CSV, KML, Maps lists). A one-time
  import path for the existing backlog is table stakes for a user with 30+ places already.
- **Copy:** Corner and Mapstr treat a shared link as the capture unit and make the user confirm
  the place. Confirming beats auto-save, because wrong guesses are the failure reviewers name.
- **Skip:** auto-detection with no confirm step.
- **Different from the competitors:** none of them import from Apple Notes or Notion text.
  That is where the builder's backlog lives, so it may be a gap, or may be a sign the demand is
  too small for them (unknown).

### Finding in the moment

- **Copy:** The Infatuation's "Perfect For" style situation tags, and Mapstr's tags suggested
  from the user's own earlier tags. Both turn a pile into "what suits tonight".
- **Copy:** map plus list views with nearby sorting, because "in the moment" starts with where I am.
- **Skip:** a recommendation engine (Corner). It needs data the builder does not have, and the pain is
  "find what I already saved", not "tell me what to like".
- **Untested:** whether the builder searches by mood, cuisine, distance or "open now". Ask or observe.

### Remembering visit details

- **Copy:** per-place notes (Google Maps list notes, Mapstr notes).
- **Different:** none found structure notes by dish. That is a candidate wedge, but it is the
  least evidenced item here (no competitor test yet, no builder usage yet).
- **Skip:** public review feeds. The builder wants private memory, not an audience.

### Lists

- **Copy:** intent-based lists ("Want To Go", "Favorites") from The Infatuation and Google, and the
  fact that one place can sit on several lists.
- **Copy:** simple sharing by link (Google, Apple, Mapstr).
- **Watch:** Google's per-list cap of 500 entries (Google Help, fetched 2026-10-26) is not a
  problem at 30 saves, and Mapstr's reported free-tier cap would matter only for heavy use.
- **Skip:** following friends and a social feed (Corner), for sprint 1. Not a pain the builder named.

## Gaps

1. No hands-on use of any app above. A `/side-by-side` on the builder's real 30 places in Google
   Maps (import) and Mapstr (share from Instagram) would show where saves fall over.
2. Yelp and Apple Maps columns lean on press and tutorials, not vendor docs.
3. Dish-level notes: no competitor confirmed. Check Beli's coverage in `competitors.md`.
4. Mapstr pricing and caps: one review, not vendor-confirmed.
