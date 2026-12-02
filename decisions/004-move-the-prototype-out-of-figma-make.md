# Decision 004: Move the Sprint 3 prototype out of Figma Make and into the repo, as a throwaway prototype

**Date:** 2026-12-01
**Status:** Accepted, 2026-12-01

## Context

- The Sprint 3 prototype was being built in Figma Make from the staged prompt kit in
  `design/mockups/sprint-3/figma-make/`. The Make AI credits ran out after F5 (version 38) on
  2026-12-01. F6 (magnetic stops) was applied by hand in Make's code editor
  (`restyle-prompts.md`).
- What's left is mostly `real-mode-prompts.md`: real clock and location, photos stored in
  IndexedDB, dish search, Home Screen install, a street map, and saving from a link. That's
  real app code, not restyling.
- Sprint 3 ends 2026-12-10, and the MSB 341 peer test and one revision round still have to
  fit in (`sprints/sprint-3-plan.md`).
- The Make export (downloaded the same day) is a plain React 19 + Vite 8 + Tailwind 4 app.
  Its Make-specific Vite plugins are written inline in `vite.config.ts`, so it doesn't depend
  on Figma's servers. Checked in a scratch copy: `pnpm install --frozen-lockfile`, `tsc
  --noEmit` and `vite build` all passed, and the dev server answered on a local port. The zip
  included the F6 hand edit (`LogScreen.tsx`), so it was current.
- Whether Make's credits reset with the billing cycle is unknown (not checked).

## Options considered

1. **Export the code and develop it in this repo with Claude Code (chosen):** git history,
   type checks, builds and the agent team all work on it. The prompt kit becomes the to-do
   list. Cons: the class link moves from Make's published site to a Vercel preview, and the
   code is Make's, not structured the way we'd choose.
2. **Keep going in Make's built-in code editor by hand: rejected,** no AI, no git, no agents;
   fine for F6's one line, too slow for the real-mode batch before 2026-12-10.
3. **Wait for credits to reset, or buy more: rejected,** unknown timing against a fixed sprint
   end, and every change would still be a prompt lottery with no diff to review.
4. **Start the real app now in `product/`: rejected,** that's the stack decision
   (`decisions/003`), which is meant to come after Sprint 3 with a spike behind it.

## Decision

**Option 1, in `prototypes/sprint-3-make/`, not `product/`.** Deciding reason: it's the only
option that gets the real-mode features built, reviewed and deployed before the sprint ends.

What it means:

- The export is copied in as-is, apart from `node_modules/` and `dist/`, plus a README. Make's
  own `CLAUDE.md`, `AGENTS.md` and `.figma/` stay so the folder can go back into Make if ever
  needed. **Those two files are instructions for Make's AI, and Claude Code loads the nested
  `CLAUDE.md` when it works in that folder.** Where they disagree with the root `CLAUDE.md`
  (for example "a dev server is already running"), the root file wins, and any agent briefed
  to work there is told so.
- `real-mode-prompts.md` is applied as code by app-builder, one prompt at a time, each
  checked on screen.
- The peer test link becomes a Vercel preview of this folder. Vercel actions ask first
  (`.claude/settings.json`).
- This prototype decides nothing about the app's stack. React + Vite stays one candidate for
  `decisions/003`, alongside a native iPhone app (the share-sheet risk in CLAUDE.md).

**Rejected:** hand edits in Make (too slow, no git), waiting for credits (unknown timing),
starting `product/` (skips the stack decision).
**Still to check:** that the Vercel preview behaves like Make's site on a real iPhone
(location, Home Screen install); whether Make credits reset monthly.

## What would change our mind

- **Make is needed for the class:** if MSB 341 requires a Make or Figma link rather than any
  clickable prototype, then publish the frozen Make version 38 for the test and keep
  building here for the revision round.
- **The Make code fights us:** if app-builder spends more time working around Make's
  structure than adding features (say, two real-mode prompts in a row need a refactor first),
  then restructure the prototype before going on, or bring `decisions/003` forward.
- **Credits come back:** if Make credits reset before 2026-12-10, don't move back. Changes
  now live in git, and Make would need a re-import of this folder first.
