import { test, expect } from "bun:test";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readlinkSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const artifact = process.env.COOP_TEST_ARTIFACT;
const knownSkills = ["agent-control", "agent-broadcast", "pair-programming", "workgroup", "quota-aware-collaboration", "coop-maintenance"];

function fixture(fn) {
  const home = mkdtempSync(join(process.cwd(), "build", "standalone-"));
  try {
    const root = join(home, ".coop");
    const installed = join(root, "install");
    mkdirSync(root);
    cpSync(artifact, installed, { recursive: true });
    const shell = join(installed, "bin/coop");
    const env = { ...process.env, HOME: home, COOP_HOME: root, COOP_STATE_DIR: join(home, "custom-state") };
    const run = (...argv) => {
      const result = spawnSync(shell, argv, { env, timeout: 6000, encoding: "utf8" });
      if (result.error || result.status !== 0) throw new Error(result.error?.message ?? result.stderr ?? result.stdout);
      return JSON.parse(result.stdout);
    };
    fn({ home, installed, run });
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
}

test("standalone registers six Skills without overwriting a different installed Skill", () => fixture(({ home, installed, run }) => {
  const entries = join(home, ".agents/skills");
  const reserved = join(entries, "agent-control");
  mkdirSync(reserved, { recursive: true });
  writeFileSync(join(reserved, "SKILL.md"), "existing skill");
  expect(run("agents", "catalog").ok).toBe(true);
  const registered = run("agents", "install", "--apply").result.entries;
  expect(registered.find(row => row.link === reserved).status).toBe("conflict");
  expect(readFileSync(join(reserved, "SKILL.md"), "utf8")).toBe("existing skill");
  for (const skill of knownSkills.filter(name => name !== "agent-control")) {
    expect(readlinkSync(join(entries, skill))).toBe(join(installed, "skills", skill));
  }
  expect(run("agents", "install", "--apply").result.entries).toEqual(registered);
}));

test("published broadcasts survive separate CLI calls and each recipient acknowledges independently", () => fixture(({ home, installed, run }) => {
  const template = readFileSync(join(installed, "skills/agent-broadcast/templates/notice.mdp"), "utf8");
  const notice = join(home, "resume.mdp");
  writeFileSync(notice, template.slice(0, template.indexOf("此处写本次")));
  run("broadcast", "publish", notice);
  const who = ["--tool", "codex", "--session-id", "fixture-1"];
  expect(run("broadcast", "check", ...who).pending_count).toBe(1);
  run("broadcast", "ack", "example-rule-update", ...who, "--reason", "Read and applied");
  expect(run("broadcast", "check", ...who).pending_count).toBe(0);
  expect(run("broadcast", "check", "--tool", "codex", "--session-id", "fixture-2").pending_count).toBe(1);
}));
