// PostToolUse (Edit | Write | MultiEdit): format + check the file just changed.
//
//   1. Format — only if the repo has a Prettier config. It currently does
//      not, so this step is skipped rather than imposing a style the code
//      base never used.
//   2. Lint the file: esbuild syntax parse + committed-secret scan
//      (scripts/lint.mjs).
//   3. Typecheck: the repo's TypeScript projects are src/twincore
//      (tsconfig.twincore.json) and src/motor-01 (tsconfig.motor-01.json).
//      Editing a file in either (or its tests) runs that project's tsc.
//      Plain .js/.jsx has no type checker configured.
//
// Any failure exits 2, which puts the error in front of Claude immediately.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { block, projectDir, readInput, repoPath, truncate } from "./lib.mjs";

const input = await readInput();
const file = repoPath(input?.tool_input?.file_path);
if (!file || !existsSync(join(projectDir, file))) process.exit(0);
if (/^(node_modules|dist|dist-ssr|tmp|output)\//.test(file)) process.exit(0);

const node = process.execPath;
const run = (args) => spawnSync(node, args, { cwd: projectDir, encoding: "utf8", timeout: 110_000 });
const failures = [];
const notes = [];

// 1. Formatter
const prettierBin = join(projectDir, "node_modules", "prettier", "bin", "prettier.cjs");
const hasPrettierConfig =
  [".prettierrc", ".prettierrc.json", ".prettierrc.js", ".prettierrc.cjs", ".prettierrc.mjs", ".prettierrc.yaml", ".prettierrc.yml", "prettier.config.js", "prettier.config.mjs", "prettier.config.cjs"]
    .some((f) => existsSync(join(projectDir, f))) ||
  Boolean(JSON.parse(readFileSync(join(projectDir, "package.json"), "utf8")).prettier);
if (hasPrettierConfig && existsSync(prettierBin)) {
  const res = run([prettierBin, "--write", "--ignore-unknown", file]);
  if (res.status !== 0) failures.push(`prettier failed on ${file}:\n${res.stderr || res.stdout}`);
  else notes.push("formatted with prettier");
} else {
  notes.push("format skipped (no formatter configured in this repo)");
}

// 2. Syntax + secrets
const lint = run([join(projectDir, "scripts", "lint.mjs"), file]);
if (lint.status !== 0) failures.push(`lint failed:\n${lint.stderr || lint.stdout}`);

// 3. Typecheck the TS project that owns the file
const tsc = join(projectDir, "node_modules", "typescript", "bin", "tsc");
const projects = [];
if (/^(src|scripts)\/twincore\//.test(file)) projects.push("tsconfig.twincore.json");
if (/^(src|scripts)\/motor-01\//.test(file)) projects.push("tsconfig.motor-01.json");
if (/^tsconfig\.[\w-]+\.json$/.test(file)) projects.push(file);
for (const project of projects) {
  if (!existsSync(tsc)) {
    failures.push(`typecheck could not run: TypeScript is not installed (run npm ci). Project: ${project}`);
    continue;
  }
  const res = run([tsc, "-p", project, "--pretty", "false"]);
  if (res.status !== 0) failures.push(`typecheck failed (tsc -p ${project}):\n${res.stdout || res.stderr}`);
  else notes.push(`typecheck ok (${project})`);
}

if (failures.length) {
  block(truncate(`post-edit check FAILED for ${file}. Fix this before continuing.\n\n${failures.join("\n\n")}`));
}
process.stdout.write(`post-edit check ok for ${file}: lint ok; ${notes.join("; ")}\n`);
process.exit(0);
