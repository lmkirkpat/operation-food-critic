# Sprint 3 prototype (from Figma Make)

The Sprint 3 clickable prototype, exported from Figma Make on 2026-12-01 (version 38 plus the
F6 magnetic-stops edit made by hand) and developed here from now on, because the Make AI
credits ran out. Why, and what this is not: `decisions/004`.

This is a **throwaway prototype**, not the app. It doesn't decide the stack; that is
`decisions/003`, after Sprint 3.

## Run it

Needs Node 22 or later. pnpm runs through `npx`, so nothing is installed globally.

```sh
cd prototypes/sprint-3-make
npx -y pnpm@10.34.3 install --frozen-lockfile
PORT=5188 FIGMA_DEV_SERVER_HOST=127.0.0.1 npx vite      # dev server, http://127.0.0.1:5188/
npx tsc --noEmit -p .                                    # type check
npx vite build                                           # production build into dist/
```

Pick your own free port. The config defaults to 8443 with `strictPort`, so it fails rather
than moving if that port is taken.

## Deploy

Live at https://food-critic-prototype.vercel.app (Vercel project `food-critic-prototype`,
linked from this folder; `.vercel/` is gitignored). Production, so it's public with no Vercel
login, which a peer needs. First deployed 2026-12-10 from `629e8cd`, git tag
`prototype-deploy-1`, for a second round of peer testing. Redeploy from this folder with
`vercel deploy --prod`, and tag each version a tester sees.

| Tag | Date | What |
|---|---|---|
| `prototype-deploy-1` | 2026-12-10 | Make build + Real mode kit; seen by peer test 002 |
| `prototype-deploy-2` | 2026-12-10 | Revision 1 (R0 to R3) from test 002 |
| `prototype-deploy-3` | 2026-12-10 | R4: Search everywhere in every place search; Results keeps its search box |
| `prototype-deploy-4` | 2026-12-10 | R5: restaurant-only search as you type (Photon), towns give their restaurants, nearest first |
| `prototype-deploy-5` | 2026-12-10 | R5 fallback: when Photon is down, name search uses Nominatim, near first |
| `prototype-deploy-6` | 2026-12-10 | One side-padding pattern: 16px inside every card and card-style row (`--card-pad-x`) |
| `prototype-deploy-7` | 2026-12-10 | One tile-list pattern: 10px between stacked tiles (`--tile-gap`); Results map tiles no longer overflow |

## Files Figma wrote, kept on purpose

- `CLAUDE.md` and `AGENTS.md` are **Figma Make's instructions for its own AI**, not this
  repo's. Some of what they say is wrong here: no dev server is "already running", and
  there's no preview panel. Where they disagree with the repo's root `CLAUDE.md`, the root
  file wins. They're kept so the folder can be re-imported into Make if we ever go back.
- `.figma/` holds Make's install, run and deploy scripts. Same reason.
- `src/data/loadPlaces.ts` reads `places.json` as a stream of JSON values and uses the last
  complete one, because Make once added an empty `{"places":[],"visits":[]}` line above the
  real data. Since RM2b the file is a straight copy of
  `design/mockups/sprint-3/figma-make/places.json` (with `glat`/`glng`) and has no stub, but
  the loader still copes if one comes back.

## House rule 14: Demo stays exactly as it is

The app has two modes (`real-mode-prompts.md`, RM0). **Demo** is what classmates peer-test:
the fixed clock `data.now` (9:41 AM), the fixed origin `data.origin` (south Orem), the
`data.logGuess` guess (Asa Ramen), the seed data, the drawn SVG map, and nothing saved across
reloads except the `ofc-mode` choice. Every tester check in Demo must keep passing.
**Real** gets the device clock, location and saving. Gate every real feature on
`mode === "real"`, unless its prompt says the change applies to both modes.

2026-12-10: revision 1 (R1 to R3, `design/mockups/sprint-3/revision-1.md`) changes Demo on
purpose, from peer test 002. Demo checks that R1 to R3 change are updated in that file, not kept.

## Where the changes come from

The prompt kit in `design/mockups/sprint-3/figma-make/` is now the to-do list.
`real-mode-prompts.md` is the next batch, applied as code instead of pasted into Make.
