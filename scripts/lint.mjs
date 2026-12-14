// Repository lint: syntax + committed-secret checks.
//
// The project has no ESLint or Prettier configuration, so this deliberately
// does not enforce a code style. It catches the two things that must never
// reach main:
//   1. Source files that do not parse (JS, JSX, TS, TSX, MJS, MTS), checked
//      with the esbuild that Vite already ships.
//   2. Secrets in tracked files: Supabase service_role JWTs, private keys,
//      live API keys, and Postgres URLs that embed a password for a
//      non-local host.
//
// Usage:
//   node scripts/lint.mjs            every tracked file
//   node scripts/lint.mjs a.jsx b.ts only the given files (used by the hook)

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { transform } from "esbuild";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));

const LOADERS = { ".js": "jsx", ".jsx": "jsx", ".mjs": "js", ".cjs": "js", ".ts": "ts", ".mts": "ts", ".tsx": "tsx" };
// Deno edge functions import from URLs; esbuild still parses them fine.
const SKIP_DIRS = /^(node_modules|dist|dist-ssr|output|tmp|Projects|redesign|phuket-3d)\//;
const BINARY = /\.(png|jpe?g|webp|avif|gif|ico|glb|gltf|hdr|exr|mp4|webm|mov|mp3|wav|woff2?|ttf|otf|pdf|zip|rar|7z|blend|fbx|psd)$/i;
const MAX_SCAN_BYTES = 2 * 1024 * 1024;

const SECRET_PATTERNS = [
  { name: "private key", re: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/ },
  { name: "Stripe live secret key", re: /\bsk_live_[0-9a-zA-Z]{16,}/ },
  { name: "AWS access key id", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "Shopify admin token", re: /\bshpat_[0-9a-fA-F]{32}\b/ },
  { name: "Supabase secret key", re: /\bsb_secret_[0-9a-zA-Z_-]{20,}/ },
  {
    name: "Postgres URL with password for a non-local host",
    re: /postgres(?:ql)?:\/\/[^\s:@/]+:[^\s@/]+@(?!(?:localhost|127\.0\.0\.1|db|postgres|host\.docker\.internal)(?:[:/\s"'`]|$))[^\s/"'`]+/,
  },
];
const JWT = /\beyJ[A-Za-z0-9_-]{8,}\.(eyJ[A-Za-z0-9_-]{8,})\.[A-Za-z0-9_-]{8,}/g;

function trackedFiles() {
  const out = execFileSync("git", ["ls-files", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return out.split("\0").filter(Boolean);
}

function serviceRoleJwt(text) {
  for (const match of text.matchAll(JWT)) {
    try {
      const payload = JSON.parse(Buffer.from(match[1], "base64url").toString("utf8"));
      if (payload?.role === "service_role") return true;
    } catch {
      // Not a decodable JWT payload; ignore.
    }
  }
  return false;
}

function scanSecrets(file, text, problems) {
  if (/(^|\/)scripts\/lint\.mjs$/.test(file)) return; // this file holds the patterns
  for (const { name, re } of SECRET_PATTERNS) {
    const match = text.match(re);
    if (match) {
      const line = text.slice(0, match.index).split("\n").length;
      problems.push(`${file}:${line}  possible ${name}`);
    }
  }
  if (serviceRoleJwt(text)) problems.push(`${file}  contains a Supabase service_role JWT (must never be committed or shipped)`);
}

async function parse(file, text, problems) {
  const loader = LOADERS[extname(file)];
  if (!loader) return;
  try {
    await transform(text, { loader, sourcefile: file, logLevel: "silent", jsx: "automatic" });
  } catch (error) {
    const first = error.errors?.[0];
    const where = first?.location ? `${file}:${first.location.line}:${first.location.column}` : file;
    problems.push(`${where}  syntax error: ${first?.text ?? error.message}`);
  }
}

const args = process.argv.slice(2);
const files = (args.length ? args.map((f) => relative(root, resolve(f)).replaceAll("\\", "/")) : trackedFiles())
  .filter((f) => !SKIP_DIRS.test(f) && !BINARY.test(f));

const problems = [];
let parsed = 0;
for (const file of files) {
  const abs = resolve(root, file);
  if (!existsSync(abs) || !statSync(abs).isFile() || statSync(abs).size > MAX_SCAN_BYTES) continue;
  const text = readFileSync(abs, "utf8");
  scanSecrets(file, text, problems);
  if (LOADERS[extname(file)]) {
    parsed += 1;
    await parse(file, text, problems);
  }
}

if (problems.length) {
  console.error(`lint: ${problems.length} problem(s)\n` + problems.map((p) => `  ✗ ${p}`).join("\n"));
  process.exit(1);
}
console.log(`lint: ok (${parsed} source files parsed, ${files.length} files scanned for secrets)`);
