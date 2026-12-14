// Recreate the disposable `db` service (docker-compose.yml), which applies
// every supabase/migrations/*.sql in order, then run supabase/tests/*.sql.
// Exits non-zero if a migration fails to apply or any test raises.
//
// Requires Docker. Usage: npm run test:db

import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../..", import.meta.url));
const run = (args, opts = {}) => spawnSync("docker", args, { cwd: root, encoding: "utf8", ...opts });

const up = run(["compose", "up", "-d", "--force-recreate", "--renew-anon-volumes", "--wait", "db"], { stdio: "inherit" });
if (up.status !== 0) {
  console.error("\ntest:db: database failed to start or a migration failed to apply. Logs:\n");
  run(["compose", "logs", "--no-color", "--tail", "60", "db"], { stdio: "inherit" });
  process.exit(1);
}

const tests = readdirSync(new URL("../../supabase/tests", import.meta.url)).filter((f) => f.endsWith(".sql")).sort();
let failed = 0;
for (const test of tests) {
  const res = run(["compose", "exec", "-T", "db", "psql", "-U", "postgres", "-d", "configuro", "-v", "ON_ERROR_STOP=1", "-q", "-f", `/tests/${test}`]);
  const output = `${res.stdout}${res.stderr}`;
  const passes = output.split("\n").filter((l) => l.includes("PASS")).map((l) => l.replace(/^.*NOTICE:\s*/, ""));
  const failure = output.split("\n").find((l) => /ERROR:/.test(l));
  console.log(`\n${test}`);
  for (const p of passes) console.log(`  ✓ ${p.replace(/^PASS\s*/, "")}`);
  if (res.status !== 0) {
    failed += 1;
    console.log(`  ✗ ${failure ? failure.replace(/^.*ERROR:\s*/, "") : output.trim()}`);
  }
}

console.log(failed ? `\ntest:db: ${failed} file(s) failed` : `\ntest:db: all ${tests.length} file(s) passed`);
process.exit(failed ? 1 : 0);
