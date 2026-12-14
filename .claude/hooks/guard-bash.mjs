// PreToolUse (Bash | PowerShell): refuse destructive commands, anything that
// touches .env files, and anything aimed at a production database.
//
// Exit 2 blocks the call and shows Claude the reason. This is a guard rail,
// not a sandbox: it pattern-matches the command text.
import { block, readInput } from "./lib.mjs";

const input = await readInput();
const original = String(input?.tool_input?.command ?? "");
if (!original.trim()) process.exit(0);

// Commit messages and heredoc bodies are prose, not commands: don't let a
// message that *mentions* ".env" or "rm -rf" block the commit.
const command = original
  .replace(/<<-?\s*(['"]?)(\w+)\1[\s\S]*?\n\s*\2\s*(?:\n|$)/g, "<<HEREDOC\n")
  .replace(/(\bgit\s+commit\b[^\n]*?\s)(-m|--message)(=|\s+)("(?:[^"\\]|\\.)*"|'[^']*')/g, "$1$2 MSG")
  .replace(/@'[\s\S]*?\n'@/g, "HERESTRING");

const RULES = [
  // Destructive file operations
  [/\brm\s+(?:[^|;&\n]*\s)?(?:-[a-zA-Z]*[rR][a-zA-Z]*|--recursive)(?=\s|$)/, "recursive rm"],
  [/\bRemove-Item\b[^|;\n]*-Recurse/i, "Remove-Item -Recurse"],
  [/\b(?:rmdir|rd)\s+\/s\b/i, "rmdir /s"],
  [/\bdel\s+[^|;\n]*\/s\b/i, "del /s"],
  [/\b(?:mkfs|format\s+[a-z]:)/i, "disk format"],
  [/\bdd\s+[^|;\n]*\bof=/, "dd to a device/file"],
  [/\bfind\b[^|;\n]*\s-delete\b/, "find -delete"],

  // Git history / work destruction
  [/\bgit\s+push\b[^|;\n]*(?:\s--force(?:-with-lease)?\b|\s-f\b|\s\+[\w/.-]+)/, "force-push"],
  [/\bgit\s+reset\s+[^|;\n]*--hard\b/, "git reset --hard"],
  [/\bgit\s+clean\s+[^|;\n]*-[a-zA-Z]*f/, "git clean -f"],
  [/\bgit\s+(?:checkout|restore)\s+(?:--\s+)?\.(?:\s|$)/, "discarding all working-tree changes"],
  [/\bgit\s+branch\s+[^|;\n]*-D\b/, "git branch -D"],
  [/\bgit\s+filter-(?:branch|repo)\b/, "history rewrite"],

  // Databases
  [/\bdrop\s+(?:table|schema|database|role|policy)\b/i, "DROP statement (write a migration instead)"],
  [/\btruncate\s+(?:table\s+)?[\w."]+/i, "TRUNCATE"],
  [/\bdisable\s+row\s+level\s+security\b|\bno\s+force\s+row\s+level\s+security\b/i, "disabling RLS"],
  [/\bsupabase\s+(?:db\s+(?:push|reset|dump)|link|migration\s+(?:repair|squash)|functions\s+deploy|secrets\b)/i, "Supabase CLI command against a linked/remote project"],
  [/--linked\b|--db-url\b/, "Supabase CLI flag that targets a remote database"],

  // Containers
  [/\bdocker\s+(?:system|volume|image|container|builder)\s+prune\b/, "docker prune"],
  [/\bdocker\s+volume\s+rm\b/, "docker volume rm"],

  // Publishing
  [/\bnpm\s+publish\b/, "npm publish"],
];

for (const [pattern, label] of RULES) {
  if (pattern.test(command)) {
    block(
      `Blocked by .claude/hooks/guard-bash.mjs: ${label}.\n` +
        `Command: ${original.slice(0, 300)}\n` +
        "This project forbids it for agents (see CLAUDE.md \"Never do\"). If it is genuinely required, stop and ask the user to run it themselves.",
    );
  }
}

// .env files: never read, print, copy, source or edit them from a shell.
if (/(?:^|[\s"'`=/\\:<>|;(&,])\.env(?:\.[\w.-]+)?(?=$|[\s"'`/\\:<>|;)&,*])/.test(command)) {
  block(
    "Blocked by .claude/hooks/guard-bash.mjs: the command touches a .env file.\n" +
      "Secrets live in .env* and must not enter the session. Variable *names* are listed in CLAUDE.md; ask the user if you need a value.",
  );
}

// Production databases: Supabase hosts, non-local Postgres URLs, and the env
// vars that carry them.
const PROD_DB = [
  /\b[a-z0-9-]+\.supabase\.(?:co|com|in)\b/i,
  /postgres(?:ql)?:\/\/(?:[^@\s/'"]+@)?(?!(?:localhost|127\.0\.0\.1|\[::1\]|db|postgres|host\.docker\.internal)(?:[:/\s'"]|$))[\w.[\]:-]+/i,
  /\b(?:DATABASE_URL|SUPABASE_DB_URL|SUPABASE_SERVICE_ROLE_KEY|SUPABASE_ACCESS_TOKEN|PGPASSWORD)\b/,
];
if (PROD_DB.some((pattern) => pattern.test(command))) {
  block(
    "Blocked by .claude/hooks/guard-bash.mjs: the command references a production database (Supabase host, remote Postgres URL or DB credential variable).\n" +
      "Use the local stack instead: `npm run test:db` (docker compose `db` service on 127.0.0.1:54329).",
  );
}

process.exit(0);
