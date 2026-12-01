import { createHash } from "node:crypto";
import { cpSync, mkdirSync, lstatSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

export const source = fileURLToPath(new URL("../", import.meta.url));
export const build = join(source, "build");
export function command(program, args, options = {}) {
  const result = spawnSync(program, args, {
    cwd: source, stdio: "inherit", timeout: 120_000, ...options,
  });
  if (result.error || result.status !== 0) {
    throw new Error(`${program} failed: ${result.error?.message ?? result.signal ?? result.status}`);
  }
  return result.stdout;
}

function write(path, content, mode) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content, { mode });
}

function verify(bytes, expected, path) {
  if (createHash("sha256").update(bytes).digest("hex") !== expected) {
    throw new Error(`Locked dependency changed: ${path}`);
  }
}

async function bundle(path, out, name, target = "bun", format = "esm") {
  const result = await Bun.build({
    entrypoints: [path], outdir: out, naming: name, target, format,
    external: ["node:*", "electron"], minify: { whitespace: true },
  });
  if (!result.success) throw new Error(result.logs.join("\n"));
}

async function release(out) {
  const lock = JSON.parse(readFileSync(join(source, "toolchain.lock.json"), "utf8"));
  const compiler = join(source, "node_modules/eliscript");
  for (const file of lock.compilerFiles) {
    verify(readFileSync(join(compiler, file.path)), file.sha256, file.path);
  }
  mkdirSync(build, { recursive: true });
  const sdk = lock.mdpSdk;
  const sdkRoot = join(source, "vendor/mdp");
  for (const file of sdk.files) {
    verify(readFileSync(join(sdkRoot, file.path)), file.sha256, file.path);
  }
  const compiled = join(build, "compiled");
  command(join(compiler, "bin/eliscript-build"), ["--config", "eliscript.json", "--out-dir", compiled, "--no-cache"],
    { env: { ...process.env, ELISCRIPT_HOME: compiler, ELISCRIPT_BOOTSTRAP_MODULE_DIR: join(compiler, "dist/bootstrap"), ELISCRIPT_JS_RUNTIME: "bun" } });

  // A fresh destination keeps obsolete assets out of every new installation.
  mkdirSync(out);
  const runtime = join(out, "runtime");
  await bundle(join(compiled, "src/main.mjs"), runtime, "coop.mjs");
  await bundle(join(compiled, "src/app-tools-main.mjs"), runtime, "app-tools.mjs", "node");
  await bundle(join(compiled, "src/remote/opencode.mjs"), join(runtime, "opencode-plugin"), "gui.cjs", "browser", "cjs");
  await bundle(join(compiled, "src/remote/cursor.mjs"), runtime, "remote-cursor.js", "browser", "iife");
  await bundle(join(compiled, "src/remote/antigravity.mjs"), runtime, "remote-antigravity.js", "browser", "iife");
  await bundle(join(sdkRoot, sdk.entry), runtime, "mdp.cjs", "node", "cjs");
  write(join(runtime, "opencode-plugin/package.json"), JSON.stringify({
    name: "coop-control", exports: { "./gui-experimental": "./gui.cjs" },
  }) + "\n");
  const resources = command("git", ["ls-files", "-z", "--", "AGENTS.md", "README.md", "CONTRIBUTING.md", "LICENSE", "docs", "resources", "schemas", "skills"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).split("\0").filter(Boolean);
  for (const name of resources) {
    const input = join(source, name);
    if (!lstatSync(input).isFile()) throw new Error(`Expected tracked regular file: ${name}`);
    write(join(out, name), readFileSync(input));
  }
  cpSync(join(compiler, "LICENSE"), join(out, "eliscript-LICENSE"));
  cpSync(join(sdkRoot, "LICENSE"), join(out, "mdp-LICENSE"));
  write(join(out, "bin/coop"), readFileSync(join(source, "tools/launcher.sh")), 0o755);
  const revision = command("git", ["rev-parse", "HEAD"], { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] }).trim();
  write(join(out, "installation.json"), JSON.stringify({ project: "coop", revision }) + "\n");

}

if (import.meta.main) {
  const [flag, destination, ...extra] = process.argv.slice(2);
  if (extra.length || (flag && (flag !== "--out" || !destination))) throw new Error("Usage: bun run build [--out DESTINATION]");
  const output = destination ? resolve(destination) : join(build, "release");
  await release(output);
  console.log(output);
}
