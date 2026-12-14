// Shared helpers for the project hooks. Hooks receive one JSON object on
// stdin (see https://docs.claude.com/en/docs/claude-code/hooks) and signal:
//   exit 0           — allow / ok (stdout shown only in verbose mode)
//   exit 2 + stderr  — block (PreToolUse) or feed the error back to Claude
//                      (PostToolUse, Stop)
import { fileURLToPath } from "node:url";
import { relative, resolve } from "node:path";

export async function readInput() {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export const projectDir = resolve(
  process.env.CLAUDE_PROJECT_DIR || fileURLToPath(new URL("../..", import.meta.url)),
);

/** Repo-relative path with forward slashes, or null if outside the repo. */
export function repoPath(file) {
  if (!file) return null;
  const rel = relative(projectDir, resolve(projectDir, file)).replaceAll("\\", "/");
  return rel.startsWith("..") ? null : rel;
}

export function block(message) {
  process.stderr.write(`${message}\n`);
  process.exit(2);
}

export function truncate(text, max = 6000) {
  return text.length > max ? `${text.slice(0, max)}\n… (${text.length - max} more characters truncated)` : text;
}
