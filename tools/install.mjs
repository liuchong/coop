import { randomUUID } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, readlinkSync, realpathSync, renameSync, rmSync, rmdirSync, symlinkSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { command, source } from "./build.mjs";

const args = process.argv.slice(2);
const options = new Map();
for (let i = 0; i < args.length; i++) {
  const flag = args[i];
  if (!["--repo", "--update", "--no-skills", "--help"].includes(flag) || options.has(flag)) {
    throw new Error(`Unknown or repeated option: ${flag}`);
  }
  const value = flag === "--repo" ? args[++i] : true;
  if (!value || (typeof value === "string" && value.startsWith("-"))) throw new Error("Expected a repository path or URL after --repo");
  options.set(flag, value);
}
if (options.has("--help")) {
  console.log("bun tools/install.mjs [--repo URL_OR_PATH] [--update] [--no-skills]");
  process.exit(0);
}

const home = homedir();
const root = resolve(process.env.COOP_HOME ?? join(home, ".coop"));
const checkout = join(root, "source");
const installed = join(root, "install");
const programs = join(home, ".local/bin");
const link = join(programs, "coop");
const launcher = join(installed, "bin/coop");
const candidate = join(root, `.candidate-${randomUUID()}`);
const backup = join(root, `.previous-${randomUUID()}`);
const lock = join(root, ".install-lock");
const commandEnv = { ...process.env, COOP_HOME: root };

function existing(path) {
  try { return lstatSync(path); }
  catch (error) { if (error.code === "ENOENT") return null; throw error; }
}

mkdirSync(root, { recursive: true, mode: 0o700 });
if (realpathSync(root) !== root) throw new Error("Use a real installation directory");
mkdirSync(lock);
try {
  const checkoutInfo = existing(checkout);
  if (!checkoutInfo) {
    if (options.has("--update")) throw new Error("Initial installation required before updating");
    const origin = spawnSync("git", ["-C", source, "remote", "get-url", "origin"], { encoding: "utf8", timeout: 10_000 });
    const remote = options.get("--repo") ?? (origin.status === 0 ? origin.stdout.trim() : realpathSync(source));
    command("git", ["clone", "--no-local", "--", remote, checkout]);
  } else {
    if (!checkoutInfo.isDirectory() || !existsSync(join(checkout, ".git"))) throw new Error("Existing source path is not the managed Git checkout");
    if (options.has("--repo")) {
      const origin = command("git", ["-C", checkout, "remote", "get-url", "origin"], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();
      if (origin !== options.get("--repo")) throw new Error("Existing checkout tracks a different repository");
    }
  }
  const metadata = JSON.parse(readFileSync(join(checkout, "package.json"), "utf8"));
  if (metadata.name !== "coop") throw new Error("Unexpected source project");
  const changes = command("git", ["-C", checkout, "status", "--porcelain"], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
  if (changes.trim()) throw new Error("Commit the intended local repair before installing. Existing edits are preserved.");
  if (options.has("--update")) command("git", ["-C", checkout, "pull", "--ff-only"]);

  const present = existing(installed);
  if (present && (!present.isDirectory()
    || JSON.parse(readFileSync(join(installed, "installation.json"), "utf8")).project !== "coop")) {
    throw new Error("Existing install directory is not owned by coop");
  }
  const existingLink = existing(link);
  if (existingLink && (!existingLink.isSymbolicLink() || resolve(programs, readlinkSync(link)) !== launcher)) {
    throw new Error(`Existing command is preserved: ${link}`);
  }
  command("bun", ["install", "--frozen-lockfile", "--ignore-scripts"], { cwd: checkout });
  command("bun", ["tools/build.mjs", "--out", candidate], { cwd: checkout });
  command(join(candidate, "bin/coop"), ["agents", "catalog"], { stdio: "ignore" });

  if (present) renameSync(installed, backup);
  try {
    renameSync(candidate, installed);
  } catch (error) {
    if (present) renameSync(backup, installed);
    throw error;
  }
  if (present) rmSync(backup, { recursive: true, force: true });
  if (!existingLink) {
    mkdirSync(programs, { recursive: true });
    symlinkSync(launcher, link);
  }
  console.log(`Source: ${checkout}\nCommand: ${link}\nRevision: ${JSON.parse(readFileSync(join(installed, "installation.json"), "utf8")).revision}`);
  if (!options.has("--no-skills")) {
    const registered = command(launcher, ["agents", "install", "--apply"], {
      env: commandEnv, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"],
    });
    const entries = JSON.parse(registered).result.entries;
    console.log(`Skill links: ${entries.filter(entry => entry.status === "registered").length} registered`);
    for (const entry of entries.filter(entry => entry.status === "conflict")) console.log(`Existing Skill preserved: ${entry.link}`);
  }
} finally {
  rmSync(candidate, { recursive: true, force: true });
  rmdirSync(lock);
}
