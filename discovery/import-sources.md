# Import sources: where the saved places live and how they get into the app

Written 2026-10-26 (researcher B, parallel run 1). Desk research from vendor docs and
secondary sources. Nothing here was tested hands-on yet, and no real export from the builder's
accounts has been opened. Under the insights rubric every item below is **Did (outside
research)** at best, and anything marked **unverified** is **Weak**.

Why this file exists: CLAUDE.md names "getting saved places into the app is painful enough that I
keep using Notes and Instagram" as the biggest open risk. This maps what each source can give us.

Counts per source are not known yet. The builder's own pooling (sprint 1, next step 1) will fill
those in. See "Open questions" at the bottom.

## Read this first: the five-line version

1. A saved entry in most of these sources is **not a place**. It is a link, an image, a caption,
   or free text. Only Google Maps saves carry a real place identity.
2. Bulk export exists for Instagram, Pinterest, Notion, Google Maps (partial). Apple Notes has
   no real bulk export. Several are slow (hours to days) and in formats whose contents are
   only partly documented.
3. Every messy entry needs a **place-resolution step** (text or link, to a place ID and
   coordinates). That step is the real import cost, and it is the same step for every source.
4. Ongoing capture from the iOS share sheet **cannot be done by a PWA**. Safari on iOS does not
   support Web Share Target (firt.dev, last update 2026-10-13). A share-sheet path on iPhone
   means a native app (Share Extension), or a workaround such as an Apple Shortcut.
5. Google Maps Takeout lists are the cleanest bulk source but the saved-list CSV contents are
   only known from secondary sources. Verify with a real export.

## Source 1: Apple Notes

- **Bulk export:** none native. Apple supports exporting one note at a time (PDF, and per a
  2021-2024 secondary source, Markdown on newer macOS). Multi-select export is reported as
  unreliable (only the top note exports). Third-party Mac apps export all notes to
  Markdown or HTML (a free one named Exporter; a paid one, Apple Notes Exporter Pro, $10-20).
  Source: Six Colors, Zapier, Standard Notes help (all 2021-2024, **may be out of date**; no
  Apple doc found). Format from third-party tools: Markdown/HTML files with attachments.
- **What an entry holds:** free text. Whatever the builder typed: place names, maybe
  neighborhoods, maybe pasted links, maybe screenshots. No structure, no place identity.
- **One-time or ongoing:** ongoing is how it is used today. Bulk is a one-time read.
- **Ongoing capture:** the app itself would need to replace the Notes habit. Notes accepts
  shares from every app, which is the bar to beat (see section on iOS).
- **Native iOS needed?** For reading notes directly from the device: yes (there is no
  documented public Notes API, and I found nothing official; **unverified**). For one-time
  import: no, a Mac export plus a parser is enough.
- **Effort:** medium. Parsing is the hard part: lines like "Tartine - good for brunch" need name
  extraction, then place lookup. A pasted Notes file the builder already has (sprint 1 step 1)
  is the best test corpus.

## Source 2: Notion

- **Bulk export:** yes. Workspace export (Settings > General > Export all workspace content)
  as HTML, Markdown or CSV plus uploaded files. A database exports as CSV, with sub-pages as
  Markdown. Only from desktop or web. Emailed link expires after 7 days. Can take up to 30
  hours depending on size. A single database export covers the current or default view only,
  not all views. Source: Notion Help, "Export your content" (fetched 2026-10-26; page date not
  shown).
- **API:** yes. Query a database, paginated with `next_cursor`. The database must be shared with
  the integration or the call returns 404. Average rate limit about 3 requests per second per
  connection. Source: Notion developer docs, rate/request limits (fetched 2026-10-26). The
  database-query page we fetched covers API versions up to `2022-06-28` and points to a newer
  "Query a data source" endpoint for `2025-09-03` and later, so **endpoint names have changed
  recently**. Read the current reference before building.
- **What an entry holds:** depends on how the builder set up the page. If it is a database, it
  has typed columns (title, tags, URL, maybe a place text field). If it is a plain page, it is
  free text. Notion has no native "place" property type per the pages I read, so a place is a
  title or text, with no identity (not mentioned in docs; absence not proof).
- **One-time or ongoing:** one-time bulk is plenty if Notion is a dying source.
- **Ongoing capture:** Notion has a share-to-page path on mobile, but we would not depend on it.
- **Native iOS needed?** No. CSV export or the REST API works from a web backend.
- **Effort:** low to medium. The CSV is the easiest import in this list *if* it is a database.

## Source 3: Instagram saved posts and collections

- **Bulk export:** yes, partly documented. "Download your information" (Accounts Center) offers
  HTML or JSON, needs the account password, and is delivered by email. Timing claims vary by
  guide: a few hours to 30 days; link expiry reported as about 4 days (third-party guides,
  2025-2026, **not verified against Instagram's help page**, which would not load for us).
  One guide (redact.dev, published 2026-06-12, modified 2026-09-29) says the archive has saved
  posts, saved reels, saved collections, collection names, what is in each collection, and
  save timestamps "when available". It does not name the file or fields.
- **What an entry holds (unverified, from general knowledge):** my understanding is each saved
  item is a **link to the post plus the author account and a save timestamp**. It does not
  include the caption, image or location tag. Confirm by opening the real export. If that is
  right, the export gives us URLs only, and the content has to be fetched from each post.
- **Getting content from a post URL:** Meta's oEmbed endpoint (graph.facebook.com) is rate
  limited at 1,000 requests/hour, does not support private, inactive or age-restricted
  accounts, and use is limited to displaying embedded content in sites and apps (Meta
  developer docs, fetched 2026-10-26). The sample response lists only `version`,
  `provider_name`, `provider_url`, `type`, `width`, `html`. The page did not say whether a token
  or app review is required, or whether caption or location come back. **So reading the
  caption or location tag of a saved post through an official route is unconfirmed, and the
  terms point to embed display, not data extraction.** Scraping the pages would likely breach
  Instagram's terms (my reading, not checked against the terms text).
- **One-time or ongoing:** both. A big backlog of saves, plus new saves every week.
- **Ongoing capture:** the Instagram share sheet has "Copy link" and the iOS system share
  sheet. A native app can receive a URL from the share sheet. See iOS section.
- **Native iOS needed?** Export import: no. Ongoing share-sheet capture: yes, or a Shortcut
  workaround.
- **Effort:** high. The entry is a URL and the place has to be recovered from caption text,
  a geotag the builder can read by eye, or the builder typing it. A competitor, Mapstr, claims to
  detect places in Instagram reels and carousels from a share (mapstr.com page, fetched
  2026-10-26, marketing claim, accuracy not stated). That shows it is possible, not that it is
  cheap or reliable.

## Source 4: Pinterest boards

- **Bulk export:** yes, by request. Settings > Privacy and data > Request your data. Up to 48
  hours to get an emailed link, sent through a third-party provider (SendSafely). Source:
  Pinterest Help Center "Download your Pinterest data" (fetched 2026-10-26). The article does
  **not** say what files or fields the download holds. Contents and format: **unknown**.
- **Other routes:** third-party userscripts and browser extensions export boards to HTML,
  CSV or JSON by scraping the page (Pinback Next, P-Boards Scraper; third party, not
  affiliated, may break, and board sections are reportedly unsupported). I did not find a
  verified official Pinterest API page: the developer docs page we fetched loaded as navigation
  only. Whether the Pinterest API v5 exposes board pins to a personal app, and under what access
  tier, is **unverified**.
- **What an entry holds (from general knowledge, unverified here):** a pin is an image plus a
  link to the source page plus a title and description. For restaurants this is often an
  article or a social post, not a place.
- **One-time or ongoing:** likely mostly one-time (the builder lists Pinterest as a store of
  places to try, not a daily capture tool).
- **Ongoing capture:** Pinterest has its own share sheet. Same iOS conclusion as Instagram.
- **Native iOS needed?** No for bulk. Yes for share-sheet capture.
- **Effort:** high per entry (image plus link, no place identity), but the count may be small.

## Source 5: Google Maps saved lists (likely future source)

- **Bulk export, official:** Google's Data Portability API schema "Maps (your places)" lists
  `maps.starred_places` and `maps.reviews`, both GeoJSON `Feature` objects with `Point`
  geometry (coordinates longitude first; 0,0 if unknown). Starred place fields: `date`,
  `google_maps_url`, `location.address`, `location.country_code`, `location.name`. Page last
  updated 2025-02-13 UTC. Saved custom lists are **not** in that schema.
  Source: developers.google.com/data-portability/schema-reference/local_actions.
- **Bulk export, Takeout:** secondary sources say Takeout gives one CSV per saved list
  (for example "Want to go", "Favorites", custom lists) with only title, note, URL and
  comment, and no coordinates or full address. A forum post and a product page agree
  on missing coordinates. These are **secondary and unverified**. Check a real export. File
  layout also differs between sources (one lists `Saved/Want to go.csv`).
- **What an entry holds:** a title, an optional note and a Google Maps URL. The URL carries a
  place identifier, so this is the one source where a **real place identity is already
  there** and a lookup by that identifier is cleaner than text matching. Details of the
  identifier format: not verified.
- **One-time or ongoing:** both. The builder did not list Google Maps among current sources,
  so it is a likely future one, not a backlog.
- **Ongoing capture:** the Google Maps share sheet and copied links.
- **Native iOS needed?** No for the CSV. Share sheet: yes, same as above.
- **Effort:** low for entries already in lists.

## The iOS share-sheet question (applies to Instagram, Pinterest, Maps, web)

- **PWA share target:** the Web Share Target manifest member lets an installed PWA receive
  shares. MDN calls it experimental, limited availability, and installed-only. firt.dev's iOS PWA
  compatibility table (last update 2026-10-13) marks `share_target` as **not supported** on iOS.
  WebKit threads from 2019-2020 say only Google had shipped it. I did not confirm via
  WebKit's own feature-status page. So a PWA **cannot appear in the iPhone share sheet**.
  It likely works on Android Chrome (MDN, general knowledge, not checked against the compat
  table, which did not load).
- **Web Share (outbound):** supported on Safari, so an app can share *out*. That does not help
  capture.
- **Workarounds that keep a web app (unverified, from general knowledge):**
  - An Apple Shortcut that sits in the share sheet, takes the URL, and posts it to the app's
    endpoint. Works on iPhone, needs a one-time install by the builder, and is not a
    public-app feature.
  - A paste box in the web app: the builder copies the link, opens the app, pastes. Two more
    taps than the share sheet.
  - Email-to-app or message-to-self, then a web inbox.
- **Native path:** a Share Extension in a native iOS app receives URLs and text from any app.
  Competitors Corner (iOS 17+, iPhone only per App Store listing) and Mapstr (iOS and
  Android) do capture from shares.

**What this means for decisions/002:** if "save from Instagram in two taps on my iPhone" is the
bar, web or PWA alone fails that bar. If a paste box or a Shortcut is acceptable for a
single-user app, web is viable. Which one the builder will actually tolerate is untested. It is the
exact bet behind the biggest risk.

## From messy entry to real place

Pipeline every source shares: raw text or URL -> candidate name and area -> place lookup ->
user confirms -> store a stable place ID, name, address, coordinates.

| Option | What it does | Cost and terms (as of fetch) | Notes |
|---|---|---|---|
| Google Places API (New) | Text Search, Autocomplete, Place Details | Pricing page last updated 2026-10-23. Text Search IDs-only: unlimited free. Text Search Pro $32 per 1,000 after 5,000 free per month. Place Details Pro $17 per 1,000 after 5,000 free. Autocomplete requests $2.83 per 1,000 after 10,000 free. | Terms: **place IDs may be stored indefinitely**. Other Places content may not be pre-fetched, cached or stored beyond the exceptions. Results shown without a map need the Google logo and attributions. So store the ID, refetch details when shown. Cached addresses and coordinates: rule not confirmed on the page we read, check the Maps Platform terms. |
| Apple MapKit JS | Map and search/geocode on the web | Free allowance of 250,000 map views and 25,000 service calls per day, tied to an Apple Developer Program membership (Apple page, fetched 2026-10-26; membership is paid, price not on that page). | Works in a web app, tied to an Apple developer account. Place data terms for storage: not checked. Native MapKit on iOS: terms not checked. |
| Foursquare Places API | Search, details, autocomplete | Official pricing snippet: first 500 Pro calls free, then $15 per 1,000 (up to 100,000). An older page says 10,000 free. Sources disagree. **Confirm before relying.** Doc pages for the API returned 404 here. | Restaurant-focused data. Storage terms: not checked. |
| Instagram or Pinterest APIs | Not place lookups | See sections above | Do not provide place identity for a saved post. |

Judgement: for one user at this scale, calls per month are small (a few hundred to a few
thousand during import, then handfuls per week), so cost is likely inside the free allowances on
Google or Apple. The constraint that matters is terms (what can be stored), not money.
**Not decided here: that is for decisions/002.**

A language model could extract candidate names from a caption or note. That is a separate
design call, and it would need an eval set (CLAUDE.md, `/eval-set`).

## Summary table

| Source | Bulk export? | Format | Has place identity? | Ongoing capture path | Needs native iOS? | Effort |
|---|---|---|---|---|---|---|
| Apple Notes | No native. Third-party Mac tools | Markdown or HTML (third party) | No (free text) | Replace the Notes habit; Notes takes shares from everywhere | No for one-time. Yes if reading live from device (unverified) | Medium |
| Notion | Yes (workspace export, API) | CSV (database), Markdown, HTML; JSON via API | Mostly no (title or text) | Paste or API | No | Low to medium |
| Instagram saves | Yes (Download your information) | JSON or HTML. Fields not confirmed, likely URL plus author plus time (unverified) | No (URL only; caption and location not in export, unverified) | iOS share sheet or copy link | For share sheet yes; for backlog no | High |
| Pinterest | Yes, by request (up to 48 hours) | Unknown (docs silent) | No (image plus link) | Pinterest share sheet | For share sheet yes; for backlog no | High |
| Google Maps lists | Partial (Takeout CSV per list; starred places GeoJSON) | CSV (title, note, URL) and GeoJSON | Yes (Maps URL; place ID not verified) | Maps share sheet or copy link | For share sheet yes; for backlog no | Low |

## What to verify next (hands-on, quick)

1. Request the Instagram, Pinterest and Google Takeout exports now. They take hours to days. Open
   the saved files and record real field names here. This one step replaces most of the
   "unverified" labels above.
2. Count saves per source and note what each entry holds (sprint 1, step 1).
3. Run 10 real entries per source through Google Places Text Search and record how many
   resolve to the right place without help. That is the real import-cost number.
4. Try the Shortcut workaround on the builder's iPhone and time it against "Copy link, open app, paste".

## Open questions for the builder

1. Which phone, iPhone only? Does anyone else need to use the app? (This changes native vs web.)
2. How many saves in each source, and which source do you add to most often today?
3. How do you save from Instagram today: the bookmark, a screenshot, or a message to yourself?
4. Is a paste box or Shortcut a fine capture step, or will anything beyond the share sheet send
   you back to Notes?
5. Do entries mostly name the restaurant, or only show food and a vibe?

## Sources (all fetched 2026-10-26 unless noted)

- Google Maps Platform pricing, last updated 2026-10-23: developers.google.com/maps/billing-and-pricing/pricing
- Google Places API policies: developers.google.com/maps/documentation/places/web-service/policies
- Google Data Portability, Maps (your places) schema, updated 2025-02-13: developers.google.com/data-portability/schema-reference/local_actions
- Apple MapKit JS limits: developer.apple.com/maps/mapkitjs/pricing
- Notion Help, export your content: notion.com/help/export-your-content
- Notion developers, database query and rate limits: developers.notion.com/reference
- Meta, Instagram oEmbed: developers.facebook.com/docs/instagram-platform/oembed/
- Pinterest Help, download your data: help.pinterest.com/en/article/download-your-pinterest-data
- firt.dev iOS PWA compatibility, updated 2026-10-13: firt.dev/notes/pwa-ios/
- MDN, share_target: developer.mozilla.org/en-US/docs/Web/Manifest/share_target
- redact.dev, Instagram data file (secondary, published 2026-06-12): redact.dev/blog/instagram-data-file-download
- Six Colors, Zapier, Standard Notes help on Apple Notes export (secondary, 2021-2024)
- Foursquare pricing (search snippet, conflicting): foursquare.com/pricing
- Mapstr feature page: mapstr.com/fonctionnalites/ne-perdez-plus-les-bonnes-adresses-reperees-en-ligne
- Corner App Store listing: apps.apple.com/app/id1668282277
