import { existsSync } from "node:fs";
import { join } from "node:path";
import { build, command } from "./build.mjs";

const artifact = process.env.COOP_TEST_ARTIFACT ?? join(build, "release");
if (!existsSync(join(artifact, "installation.json"))) throw new Error("Run bun run build first or set COOP_TEST_ARTIFACT");
const suites = process.argv.slice(2);
command("bun", ["test", "--timeout", "12000", ...((suites.length ? suites : [join(build, "compiled/tests/agents/integration.mjs"), join(build, "compiled/tests/agents/unit.mjs"), "./tests/standalone.test.mjs"]))], {
  env: { ...process.env, COOP_TEST_ARTIFACT: artifact },
});
