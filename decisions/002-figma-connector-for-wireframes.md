# Decision 002: Use the official Figma plugin (remote MCP) for wireframes and the prototype, with write access for ui-designer only

**Date:** 2026-11-27
**Status:** Accepted, 2026-11-27

## Context

Sprint 3 (`sprints/sprint-3-plan.md`, which is MSB 341 Sprint 6) needs a clickable Figma
prototype with wireframes for four flows, peer-tested in class. So the design work has to end
up in Figma, not in the HTML mockups `ui-designer` makes by default (`/mockup`). The agent team
can only help with that if an agent can write to Figma.

- The official Figma plugin is installed at user scope and connects to Figma's remote MCP
  server (`plugin:figma:figma`). The builder signed in with `/mcp` on 2026-11-27.
- `whoami` returns a Full seat on a student-tier team, so write tools are available.
- `use_figma` (runs Figma Plugin API JavaScript in a file) loaded through ToolSearch, along with
  `create_new_file`, `create_session`, `get_screenshot`, `get_metadata` and `generate_diagram`.
  On this date the write tool is confirmed to be *available*. No write has run against a real
  file yet; the first wireframe task is that test.
- Claude Code 2.1.332. Subagents get MCP tools only if their `tools:` line names them.
- The ownership hook (`.claude/hooks/ownership.json`) covers repo files only. Figma writes land
  outside the repo, so nothing enforces who may edit a Figma file except the tool lists.

## Options considered

1. **Official Figma plugin, remote MCP (chosen):** first-party, write access through
   `use_figma`, ships skills (`figma-use`, `figma-generate-design`) that cover known Plugin API
   traps. Cons: rate limits on a student plan (not measured yet), and edits aren't versioned in
   git.
2. **Figma desktop app's local Dev Mode MCP: rejected,** it's read-oriented (design to code) and
   needs the desktop app open.
3. **HTML mockups, then rebuild them by hand in Figma: rejected,** it doubles the work, and the
   class asks for a Figma prototype.
4. **Draw everything by hand in Figma, no agent: rejected,** it skips learning goal 4 (agentic
   workflow), which is half the point of the sprint.

## Decision

**Option 1.** Deciding reason: it's the only route that lets an agent write frames straight
into the Figma file the class will test.

What it means:

- **ui-designer** gets the Figma write and read tools (`use_figma`, `create_new_file`,
  `create_session`, `get_metadata`, `get_screenshot`, `get_comments`, `search_design_system`,
  `get_libraries`, `get_variable_defs`, `upload_assets`, `generate_diagram`, `get_figjam`,
  `whoami`). Its "In this repo" section says how to use them: load `/figma-use` first, one
  session per task, the cockpit hands out the file key, and never delete frames it didn't make.
- **design-reviewer** gets read-only Figma tools (`create_session`, `get_metadata`,
  `get_screenshot`, `get_comments`, `get_variable_defs`), so it can check wireframes without
  being able to edit what it checks (`decisions/001`).
- No other persona gets Figma tools. The cockpit can use them directly.
- The stack decision, planned as `002`, is now `003`.

**Rejected:** desktop Dev Mode MCP (read-oriented), HTML then rebuild (double work), hand only
(skips the agent workflow goal).
**Still to check:** a real `use_figma` write to the Sprint 3 file; whether subagents actually
receive the plugin's MCP tools; rate limits on a student seat during a full wireframe pass.

## What would change our mind

- **Subagents can't see the tools:** if ui-designer reports the `mcp__plugin_figma_figma__*`
  tools are missing, then run the Figma writes from the cockpit and keep ui-designer on flows
  and screen lists.
  *2026-11-27 (Run 2, `parallel-runs.md`):* ui-designer had the tools and drew the flow map
  (node `3:2`) in 3 Figma calls, no errors. The cockpit's own first write (pages) also worked.
  Points to keeping the decision.
- **Rate limits bite:** if a wireframe pass hits Figma MCP rate limits more than once, then batch
  frames into fewer, larger `use_figma` calls, or move the rest of the drawing to the builder.
  *2026-11-27 (Run 2):* no rate limits across ~6 calls. A full wireframe pass is the real test.
  *2026-11-27 (Run 2, wave 4, the full wireframe pass):* no rate-limit errors. Two calls went
  silent (582 s and 1101 s), but the power log shows the laptop lid closed at 18:28 (clamshell
  sleep until 21:11), so the stalls were the Mac sleeping, not Figma. One silent write had
  landed anyway. Points to keeping the decision; the full pass on an awake machine is untested.
- **Agent frames cost more to fix than to draw:** if the builder spends longer fixing an agent's
  frames than drawing them would take (timed, per screen), then use agents for flow maps and
  copy only.
