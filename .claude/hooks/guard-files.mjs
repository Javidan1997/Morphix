// PreToolUse (Edit | Write | MultiEdit | NotebookEdit): refuse edits to
// secrets, generated output, and migrations that are already committed.
import { execFileSync } from "node:child_process";
import { block, projectDir, readInput, repoPath } from "./lib.mjs";

const input = await readInput();
const file = repoPath(input?.tool_input?.file_path ?? input?.tool_input?.notebook_path);
if (!file) process.exit(0);

const name = file.split("/").pop();

if (/^\.env(\..+)?$/.test(name)) {
  block(`Blocked by .claude/hooks/guard-files.mjs: ${file} is an env file. Secrets are managed by the user, not the agent.`);
}

const GENERATED = [
  [/^(dist|dist-ssr|node_modules|output)\//, "build output / installed dependencies"],
  [/^package-lock\.json$/, "the npm lockfile (change it only via npm install)"],
  [/^shopify\/theme\/assets\/maison-08-[\w-]+\.js$/, "a Vite build of shopify/src/maison-08 (npm run theme:maison-08)"],
  [/^shopify\/theme\/assets\/shadeline-viewer\.js$/, "a Vite build of shopify/src/shadeline-viewer.js (npm run theme:viewer)"],
  [/^supabase\/\.(branches|temp)\//, "Supabase CLI local state"],
];
for (const [pattern, why] of GENERATED) {
  if (pattern.test(file)) block(`Blocked by .claude/hooks/guard-files.mjs: ${file} is generated (${why}). Edit the source and rebuild instead.`);
}

// A committed migration may already be applied to production. Never rewrite
// it; add a new timestamped migration instead.
if (/^supabase\/migrations\/.+\.sql$/.test(file)) {
  let committed = false;
  try {
    execFileSync("git", ["cat-file", "-e", `HEAD:${file}`], { cwd: projectDir, stdio: "ignore" });
    committed = true;
  } catch {
    committed = false;
  }
  if (committed) {
    block(
      `Blocked by .claude/hooks/guard-files.mjs: ${file} is a committed migration and may already be applied in production.\n` +
        "Create a new migration (supabase/migrations/<UTC yyyymmddhhmmss>_<name>.sql) instead, e.g. via /migrate.",
    );
  }
}

process.exit(0);
