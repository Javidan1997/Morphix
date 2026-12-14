// Stop: run the unit test suite (`npm test`) before the session hands control
// back, so a turn can't end with red tests unnoticed.
//
//   green                         → exit 0, one-line summary on stdout
//   red (first time this turn)    → exit 2: Claude is told to fix the tests
//   red again after being blocked → exit 0 with a visible warning for the
//                                   user (avoids an endless stop/fix loop)
import { spawnSync } from "node:child_process";
import { projectDir, readInput, truncate } from "./lib.mjs";

const input = await readInput();

const res = spawnSync("npm test", {
  cwd: projectDir,
  shell: true,
  encoding: "utf8",
  timeout: 170_000,
  env: { ...process.env, FORCE_COLOR: "0", NO_COLOR: "1" },
});
const output = `${res.stdout ?? ""}${res.stderr ?? ""}`;
const count = (label) => Number(output.match(new RegExp(`^# ${label} (\\d+)`, "m"))?.[1] ?? NaN);
const pass = count("pass");
const fail = count("fail");
const summary = Number.isNaN(pass) ? "test runner produced no summary" : `${pass} passed, ${fail} failed`;

if (res.status === 0) {
  process.stdout.write(`npm test: ${summary}\n`);
  process.exit(0);
}

if (input?.stop_hook_active) {
  process.stdout.write(
    JSON.stringify({
      systemMessage: `⚠ Tests are still failing (${summary}). The session is ending with red tests — run \`npm test\` to see them.`,
    }),
  );
  process.exit(0);
}

process.stderr.write(
  truncate(`npm test is failing (${summary}). Fix the failures (or explain to the user why they cannot be fixed) before finishing.\n\n${output.trim()}`),
);
process.exit(2);
