// Tests for the agent team's hooks (decisions/001). Run: node --test .claude/hooks/test/
// Each hook runs as a child process against a throwaway git repo, the way Claude Code runs it.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync, execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { globToRegExp, owns, loadOwnership } from "../lib.mjs";

const HOOKS = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const TABLE = loadOwnership(path.join(HOOKS, "ownership.json"));

function makeRepo() {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.homedir(), ".ofc-hook-test-")));
  const g = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { cwd: dir, stdio: "ignore" });
  g("init", "-q", "-b", "main");
  g("commit", "-q", "--allow-empty", "-m", "init");
  return { dir, g, done: () => fs.rmSync(dir, { recursive: true, force: true }) };
}

function run(hook, payload, args = []) {
  const input = typeof payload === "string" ? payload : JSON.stringify(payload);
  const r = spawnSync("node", [path.join(HOOKS, hook), ...args], { input, encoding: "utf8" });
  return { code: r.status, err: r.stderr, out: r.stdout };
}

const sub = (type, id, extra) => ({ agent_type: type, agent_id: id, ...extra });

// --- glob and table ---

test("globs: * stays in one folder, ** crosses folders, ! takes paths back out", () => {
  assert.ok(globToRegExp("specs/*/spec.md").test("specs/001-x/spec.md"));
  assert.ok(!globToRegExp("specs/*/spec.md").test("specs/a/b/spec.md"));
  assert.ok(globToRegExp("mentor/**").test("mentor/test/a.test.js"));
  assert.ok(owns(["specs/**", "!specs/*/teaching-design.md"], "specs/004-x/plan.md"));
  assert.ok(!owns(["specs/**", "!specs/*/teaching-design.md"], "specs/004-x/teaching-design.md"));
});

test("table: builders don't own eval cases, specs or designs; checkers own nothing", () => {
  const a = TABLE.agents;
  assert.ok(owns(a["app-builder"], "product/app/page.tsx"));
  assert.ok(!owns(a["app-builder"], "product/evals/recs/cases/01.json"));
  assert.ok(!owns(a["app-builder"], "specs/001-lists/spec.md"));
  assert.ok(owns(a["app-builder"], "specs/001-lists/tasks.md"));
  assert.ok(!owns(a["app-builder"], "design/mockups/list-view.html"));
  for (const who of ["reviewer", "design-reviewer", "qa-auditor"]) assert.deepEqual(a[who], [], who);
});

test("table: the spec, the mockups and the research have different owners", () => {
  const a = TABLE.agents;
  assert.ok(owns(a["spec-writer"], "specs/001-lists/spec.md"));
  assert.ok(!owns(a["spec-writer"], "design/mockups/x.html"));
  assert.ok(owns(a["ui-designer"], "design/mockups/x.html"));
  assert.ok(!owns(a["ui-designer"], "product/app/page.tsx"));
  assert.ok(owns(a["user-researcher"], "discovery/competitors.md"));
  assert.ok(!owns(a["user-researcher"], "specs/001-lists/spec.md"));
});

test("table: nobody but the cockpit owns the agents, hooks, decisions or CLAUDE.md", () => {
  for (const f of [".claude/agents/reviewer.md", ".claude/hooks/ownership.json", ".claude/settings.json", "decisions/002-x.md", "CLAUDE.md"]) {
    for (const [name, pats] of Object.entries(TABLE.agents)) assert.ok(!owns(pats, f), `${name} owns ${f}`);
  }
});

// --- ownership hook ---

test("ownership: the cockpit writes anywhere", (t) => {
  const r = makeRepo(); t.after(r.done);
  assert.equal(run("ownership.mjs", { cwd: r.dir, tool_input: { file_path: path.join(r.dir, "CLAUDE.md") } }).code, 0);
});

test("ownership: a persona writes its own files and is blocked elsewhere, with the owner named", (t) => {
  const r = makeRepo(); t.after(r.done);
  const ok = run("ownership.mjs", sub("ui-designer", "a1", { cwd: r.dir, tool_input: { file_path: path.join(r.dir, "design/mockups/list.html") } }));
  assert.equal(ok.code, 0);
  const no = run("ownership.mjs", sub("ui-designer", "a1", { cwd: r.dir, tool_input: { file_path: path.join(r.dir, "product/app/page.tsx") } }));
  assert.equal(no.code, 2);
  assert.match(no.err, /belongs to app-builder/);
});

test("ownership: read-only reviewers can't write at all", (t) => {
  const r = makeRepo(); t.after(r.done);
  for (const who of ["reviewer", "design-reviewer", "qa-auditor"]) {
    assert.equal(run("ownership.mjs", sub(who, "a2", { cwd: r.dir, tool_input: { file_path: path.join(r.dir, "notes.md") } })).code, 2);
  }
});

test("ownership: an unlisted subagent type gets no writes", (t) => {
  const r = makeRepo(); t.after(r.done);
  const res = run("ownership.mjs", sub("general-purpose", "a3", { cwd: r.dir, tool_input: { file_path: path.join(r.dir, "product/x.ts") } }));
  assert.equal(res.code, 2);
  assert.match(res.err, /isn't in .claude\/hooks\/ownership.json/);
});

test("ownership: relative paths resolve against cwd; temp is open; outside the repo is blocked", (t) => {
  const r = makeRepo(); t.after(r.done);
  assert.equal(run("ownership.mjs", sub("app-builder", "a4", { cwd: r.dir, tool_input: { file_path: "product/app/page.tsx" } })).code, 0);
  assert.equal(run("ownership.mjs", sub("app-builder", "a4", { cwd: r.dir, tool_input: { file_path: path.join(os.tmpdir(), "scratch.txt") } })).code, 0);
  const home = path.join(os.homedir(), "Documents", "outside-the-repo.txt");
  assert.equal(run("ownership.mjs", sub("app-builder", "a5", { cwd: r.dir, tool_input: { file_path: home } })).code, 2);
});

test("ownership: unreadable input or no file path blocks a subagent", () => {
  assert.equal(run("ownership.mjs", "not json").code, 2);
  assert.equal(run("ownership.mjs", sub("app-builder", "a6", { tool_input: {} })).code, 2);
});

// --- git guard ---

const bash = (cwd, command, who) => ({ cwd, tool_input: { command }, ...(who ? sub(who, "g1") : {}) });

test("git guard: shared-tree commands are blocked for everyone on main", (t) => {
  const r = makeRepo(); t.after(r.done);
  for (const c of ["git add -A", "git add .", "cd x && git add --all", "git -C . add -u", "git commit -am wip", "git reset --hard",
    "git clean -fd", "git stash", "git checkout -- .", "git restore ."]) {
    assert.equal(run("git-guard.mjs", bash(r.dir, c)).code, 2, c);
  }
});

test("git guard: ordinary git work passes", (t) => {
  const r = makeRepo(); t.after(r.done);
  for (const c of ["git add product/app/page.tsx", "git commit -m 'add a tool'", "git commit --amend --no-edit", "git status",
    "git stash list", "git diff main...feature", "ls -la", "git log --oneline -5"]) {
    assert.equal(run("git-guard.mjs", bash(r.dir, c, "app-builder")).code, 0, c);
  }
});

test("git guard: the cockpit may push and merge; subagents may not", (t) => {
  const r = makeRepo(); t.after(r.done);
  for (const c of ["git push", "git push origin main", "git merge --no-edit feature"]) {
    assert.equal(run("git-guard.mjs", bash(r.dir, c)).code, 0, c);
    assert.equal(run("git-guard.mjs", bash(r.dir, c, "app-builder")).code, 2, c);
  }
  assert.equal(run("git-guard.mjs", bash(r.dir, "git rebase main", "app-builder")).code, 2);
});

test("git guard: every cockpit push asks the human, however it's written; other git work doesn't", (t) => {
  const r = makeRepo(); t.after(r.done);
  for (const c of ["git push", "git push origin main", "git -C . push origin main", "cd x && git push"]) {
    const res = run("git-guard.mjs", bash(r.dir, c));
    assert.equal(res.code, 0, c);
    assert.equal(JSON.parse(res.out).hookSpecificOutput.permissionDecision, "ask", c);
  }
  for (const c of ["git merge --no-edit feature", "git status", "git log --oneline -5"]) {
    assert.equal(run("git-guard.mjs", bash(r.dir, c)).out, "", c);
  }
});

test("git guard: subagents can't remove worktrees or delete, force or rename branches; the cockpit can", (t) => {
  const r = makeRepo(); t.after(r.done);
  for (const c of ["git worktree remove --force ../wt", "git worktree prune", "git worktree move a b", "git branch -D feat-x",
    "git branch -d feat-x", "git branch --delete feat-x", "git branch -f main HEAD~1", "git branch -m old new"]) {
    assert.equal(run("git-guard.mjs", bash(r.dir, c, "app-builder")).code, 2, c);
    assert.equal(run("git-guard.mjs", bash(r.dir, c)).code, 0, c);
  }
  for (const c of ["git branch", "git branch -a", "git branch --merged", "git worktree list"]) {
    assert.equal(run("git-guard.mjs", bash(r.dir, c, "app-builder")).code, 0, c);
  }
});

test("git guard: a subagent can't switch branches in the shared tree, but can restore its own file", (t) => {
  const r = makeRepo(); t.after(r.done);
  for (const c of ["git checkout feature", "git checkout -b new", "git switch main", "git switch -c new"]) {
    assert.equal(run("git-guard.mjs", bash(r.dir, c, "spec-writer")).code, 2, c);
    assert.equal(run("git-guard.mjs", bash(r.dir, c)).code, 0, c);
  }
  for (const c of ["git checkout -- specs/001-x/spec.md", "git restore specs/001-x/spec.md"]) {
    assert.equal(run("git-guard.mjs", bash(r.dir, c, "spec-writer")).code, 0, c);
  }
});

test("git guard: inside its own worktree a subagent may switch branches", (t) => {
  const r = makeRepo(); t.after(r.done);
  const wt = path.join(r.dir, "..", path.basename(r.dir) + "-wt3");
  r.g("worktree", "add", "-q", "-b", "wt", wt);
  t.after(() => fs.rmSync(wt, { recursive: true, force: true }));
  assert.equal(run("git-guard.mjs", bash(wt, "git checkout -b wt-2", "app-builder")).code, 0);
});

test("git guard: force-push is blocked even for the cockpit", (t) => {
  const r = makeRepo(); t.after(r.done);
  for (const c of ["git push --force", "git push -f origin main", "git push --force-with-lease"]) {
    assert.equal(run("git-guard.mjs", bash(r.dir, c)).code, 2, c);
  }
});

test("git guard: inside its own worktree an agent may stage everything", (t) => {
  const r = makeRepo(); t.after(r.done);
  const wt = path.join(r.dir, "..", path.basename(r.dir) + "-wt2");
  r.g("worktree", "add", "-q", "-b", "wt", wt);
  t.after(() => fs.rmSync(wt, { recursive: true, force: true }));
  assert.equal(run("git-guard.mjs", bash(wt, "git add -A", "app-builder")).code, 0);
  assert.equal(run("git-guard.mjs", bash(wt, "git push", "app-builder")).code, 2);
});

test("git guard: unreadable input blocks", () => {
  assert.equal(run("git-guard.mjs", "nope").code, 2);
});

// --- settings ---

test("settings: every PreToolUse hook blocks when it fails, and pushes ask", () => {
  const s = JSON.parse(fs.readFileSync(path.join(HOOKS, "..", "settings.json"), "utf8"));
  for (const entry of s.hooks.PreToolUse) {
    for (const h of entry.hooks) assert.equal(h.onFailure, "block", entry.matcher);
  }
  assert.ok(s.permissions.ask.includes("Bash(git push *)"));
});

// --- merge check ---

test("check-branch: lists files a branch changed outside its agent's", (t) => {
  const r = makeRepo(); t.after(r.done);
  r.g("checkout", "-q", "-b", "feat-x");
  fs.mkdirSync(path.join(r.dir, "product/app"), { recursive: true });
  fs.mkdirSync(path.join(r.dir, "specs/001-x"), { recursive: true });
  fs.writeFileSync(path.join(r.dir, "product/app/page.tsx"), "");
  r.g("add", "product/app/page.tsx"); r.g("commit", "-q", "-m", "page");
  const script = path.join(HOOKS, "check-branch.mjs");
  const clean = spawnSync("node", [script, "feat-x", "app-builder"], { cwd: r.dir, encoding: "utf8" });
  assert.equal(clean.status, 0, clean.stdout + clean.stderr);
  fs.writeFileSync(path.join(r.dir, "specs/001-x/spec.md"), "x");
  r.g("add", "specs/001-x/spec.md"); r.g("commit", "-q", "-m", "sneaky");
  const dirty = spawnSync("node", [script, "feat-x", "app-builder"], { cwd: r.dir, encoding: "utf8" });
  assert.equal(dirty.status, 1);
  assert.match(dirty.stdout, /specs\/001-x\/spec.md  \(owner: spec-writer\)/);
});
