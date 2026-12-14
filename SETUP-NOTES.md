# Claude Code setup — notes

Branch `claude-setup`. What was added, what was actually verified (with how), and what is
not done. Written 2026-12-14.

## What each file does

| File | Purpose |
|---|---|
| `CLAUDE.md` | Agent contract: purpose, stack + exact versions, architecture map, inquiries data model, settled auth/RLS rules, commands, observed conventions, never-do list, definition of done. 118 lines. |
| `.claude/settings.json` | Shared permissions (allowlist for npm scripts, read-only git, docker compose build/config/ps/logs; deny recursive rm, force-push, `git reset --hard`, `supabase db push/reset`, any Read/Edit/Write of `.env*`) and the hook wiring below. |
| `.claude/hooks/guard-bash.mjs` | **PreToolUse Bash\|PowerShell.** Blocks destructive commands (recursive rm / `Remove-Item -Recurse`, force-push incl. `+ref` and `--force-with-lease`, `reset --hard`, `clean -f`, `checkout -- .`, `branch -D`, DROP/TRUNCATE, disabling RLS, docker prune, `npm publish`), anything touching a `.env*` file, and production-DB access (`*.supabase.co`, non-local Postgres URLs, `DATABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`/`PGPASSWORD`…). Ignores commit-message and heredoc text so a message *mentioning* `.env` isn't blocked. |
| `.claude/hooks/guard-files.mjs` | **PreToolUse Edit\|Write\|MultiEdit\|NotebookEdit** (extra, not requested). Blocks edits to `.env*`, generated files (`dist/`, `dist-ssr/`, `package-lock.json`, `shopify/theme/assets/maison-08-*.js`, `shadeline-viewer.js`) and to **committed** migrations. |
| `.claude/hooks/post-edit-check.mjs` | **PostToolUse Edit\|Write\|MultiEdit.** Formats only if a Prettier config exists (none does — see "not done"), lints the changed file (syntax + secrets), runs `tsc -p` for the TS project that owns it (`twincore` / `motor-01`). Exit 2 with the error on failure. |
| `.claude/hooks/stop-tests.mjs` | **Stop.** Runs `npm test`. Red → exit 2 so Claude must fix it; red again after that → lets the session end but shows the user a warning (prevents an endless loop). |
| `.claude/hooks/lib.mjs` | Shared stdin/exit helpers for the hooks. |
| `.claude/agents/code-reviewer.md` | Read-only (Read/Grep/Glob) reviewer: bugs, security, RLS recursion / anon access, drift from CLAUDE.md. Severity-ranked output + verdict. |
| `.claude/agents/db-migrations.md` | New timestamped migration + rollback in `supabase/rollbacks/`, 7-point RLS checklist (recursion first), proves it with `npm run test:db`. Never touches hosted Supabase. |
| `.claude/agents/test-writer.md` | Adds `node:test` suites for changed code, following the existing `scripts/<app>/*.test.mts` convention; registers them in `npm test`. |
| `.claude/agents/devops.md` | Owns Dockerfile, compose, `.dockerignore`, both CI files; has a fixed verification routine. |
| `.claude/commands/review.md` | `/review [range]` → passes the diff to code-reviewer (which has no shell). |
| `.claude/commands/ship.md` | `/ship [--skip-docker]` → lint, typecheck, unit tests, DB tests (if `supabase/` changed), `docker compose build web`, summary table. Never pushes. |
| `.claude/commands/migrate.md` | `/migrate <description>` → db-migrations agent, then re-verifies (no committed migration modified, `test:db` passes). |
| `scripts/lint.mjs` | `npm run lint`: esbuild parse of all tracked JS/JSX/TS/TSX + committed-secret scan (service_role JWTs, private keys, live keys, Postgres URLs with passwords for remote hosts). |
| `package.json` | New aggregate scripts `lint`, `typecheck`, `test`, `test:db` (compose existing commands; no new dependencies). |
| `Dockerfile` | Multi-stage: `npm ci` → `npm run build` → `node:22-alpine` runtime as `node` user serving `dist/` with the repo's `scripts/serve-pages.mjs` (GitHub-Pages routing). `HEALTHCHECK` via wget. |
| `.dockerignore` | Keeps ~4 GB of local folders (`Projects*`, `tmp/`, `redesign/`, `output/`, `phuket-3d/`) and private `.env` files out of the context. |
| `docker-compose.yml` | `web` (the image, port 8080, healthcheck) + `db` (disposable `postgres:17-alpine` on 127.0.0.1:54329, healthcheck waits for migrations). |
| `docker/db/initdb/*` | Supabase shim (roles, `auth.users`, `auth.uid()`, Supabase-style default grants) + script applying all migrations in order. |
| `supabase/tests/rls.test.sql`, `scripts/db/test-rls.mjs` | `npm run test:db`: fresh DB → all migrations → 8 RLS assertions. |
| `.github/workflows/ci.yml`, `.gitlab-ci.yml` | install → lint → typecheck → test (unit + DB/RLS) → docker build + smoke test. No deploy, no push. |
| `.gitattributes` | LF for `*.sh` (they're bind-mounted into Linux containers; `core.autocrlf=true` here). |
| `.gitignore` | `.claude/` was fully ignored; now `settings.json`, `hooks/`, `agents/`, `commands/` are shared, `settings.local.json` + local skills stay ignored. |

## Verified — actually run on this machine (Windows 11, Node 22.11, Docker 29.9)

| Check | Result |
|---|---|
| `npm run lint` | ✅ 232 source files parsed, 496 files scanned. Also confirmed it **fails** on an injected JSX syntax error and on a fake service_role JWT. |
| `npm run typecheck` | ✅ both projects (baseline was broken locally only because `tsc` was missing from a stale `node_modules`). |
| `npm test` | ✅ 8/8 (4 twincore + 4 motor-01). |
| `npm run build` | ✅ exit 0, 54 template pages, ~345 MB `dist/`. |
| `npm run test:db` | ✅ both migrations apply cleanly to a fresh DB; 8/8 RLS assertions pass. **Against the pre-fix schema (first migration only) it fails with `42P17 infinite recursion detected in policy for relation "configuro_admins"`** — the test reproduces the 12 Sep bug. |
| `docker compose build web` | ✅ image `configuro-site:local`, 874 MB (mostly site media). |
| `docker compose up -d --wait web` | ✅ `healthy`; runs as `node` (uid 1000); `/`, `/pergola-configurator`, `/twincore/`, `/templates/motor-01/` → 200, directories → 301, unknown → 404 (GitHub Pages behaviour). |
| Hook unit cases | ✅ 47/47 sample commands/paths allowed or blocked as intended (found and fixed a regex miss on `rm -rf` along the way). PostToolUse: catches a TS type error and a JSX syntax error, passes clean files. Stop: green → exit 0; red → exit 2; red with `stop_hook_active` → warning, exit 0. |
| Hooks firing **in a live session** | ✅ PreToolUse: during this setup session the guard blocked one of my own commands (a local Postgres simulation using `PGPASSWORD`). ✅ PostToolUse: writing a probe file with a type error returned the tsc error to the agent immediately. Stop: verified by direct invocation; it runs at every turn end. |
| `/review` command + code-reviewer agent | ✅ headless `claude -p "/review HEAD~1..HEAD"`: all 3 commands and 4 agents were discovered; the run launched the `code-reviewer` subagent, which used only Read/Glob and returned a severity-ranked review of the CI commit (verdict "approve with fixes"). Its 3 major findings (cache-miss hard-fail, double CI runs, GitLab DB job hardcoding the shim) plus one minor were valid and are fixed in the last CI commit. Caveat: the `Skill("review")` call did not inline the project command — the model then read `.claude/commands/review.md` itself — so the built-in `/review` may be taking the name first. (A first attempt died on a transient API stall.) |
| GitLab `test:db` job script | ✅ simulated locally with a Postgres service container + psql client (exact job commands). |
| CI YAML + compose syntax | ✅ parsed (PyYAML) and `docker compose config -q`. |
| Prod bundle leak check | ✅ built with canary `VITE_ADMIN_EMAIL`/`VITE_ADMIN_PASSWORD`: neither appears in the output — the `import.meta.env.DEV` guard works. |

## Not verified / not finished — be aware

- **Neither CI pipeline has run on GitHub or GitLab.** Only the YAML syntax and the GitLab DB job's
  commands were checked locally. First real run may need tweaks (e.g. GitLab runner needs Docker-in-Docker
  privileges for the `docker` stage; `actions/cache` restore between jobs).
- **No formatter.** The repo has no Prettier/ESLint config and two different styles (main site vs TS apps),
  so the "formatter" step is a deliberate no-op until you choose one. `npm run lint` is a syntax +
  secret check, not a style linter. Adopting ESLint/Prettier is your call (would touch many files).
- **Plain JS/JSX is not type-checked** (only `src/twincore`, `src/motor-01` are TS projects). The Deno
  Edge Function isn't type-checked either (no Deno toolchain in the repo).
- `/ship` and `/migrate`, and the `db-migrations`, `test-writer`, `devops` agents, were **not** exercised
  end-to-end; every step they call was run individually.
- **Name clash:** Claude Code also has a built-in `/review`, and this machine has a `/ship` skill installed
  from a plugin. See the `/review` row above for which one won here; if a project command is ever
  shadowed, rename it (e.g. `/ship-check`).
- The DB shim is **not Supabase** (no PostgREST, GoTrue, storage). It covers what the current migrations
  use. In particular it reproduces Supabase's broad default table grants, so RLS — not grants — is what
  the tests exercise.
- Browser checks (`check:twincore`, `check:motor-01`) need Chrome + a running server; not run, not in CI.
- `npm ci` could not run cleanly here: two Vite dev servers (ports 5199/5231, started before this session)
  hold `node_modules/@esbuild/win32-x64/esbuild.exe`. I left them running and used `npm install`
  instead; `package-lock.json` is unchanged.
- Your previous `.claude/settings.json` was a personal auto-approve config (`Bash(*)`, `mcp__*(*)`, hooks
  that auto-approve ExitPlanMode and auto-answer AskUserQuestion with "yes"). It is moved, unchanged,
  into the git-ignored `.claude/settings.local.json`, so your local behaviour is the same; `deny` rules and
  the guard hooks still apply on top. Remove those entries there if you want the allowlist to bite locally.
- Hooks add latency: PostToolUse on a TS file runs `tsc` (~3–5 s); Stop runs `npm test` (~1 s).
- **The allowlist needs workspace trust.** A headless `claude -p` run here logged: *"Ignoring 31
  permissions.allow entries from .claude/settings.json: this workspace has not been trusted."* Open
  Claude Code interactively in the repo once and accept the trust dialog (each teammate, once).
- Settings/hook changes take effect for new sessions; run `/hooks` in an open session to review them.

## Pre-existing issues found during the audit (not changed)

1. **Grants don't enforce "anon may only insert".** The 12 Sep migration *adds* grants but revokes nothing;
   on a standard Supabase project the default privileges already give `anon` broad table rights, so RLS
   alone is what stops reads/updates/deletes (it does — tests prove it). For defence in depth:
   `revoke all on public.configuro_inquiries, public.configuro_admins from anon;` then re-grant insert.
   Confirm the live grants with the Supabase advisor first.
2. `deploy-pages.yml` passes `VITE_ADMIN_EMAIL`/`VITE_ADMIN_PASSWORD` into the production build. Not
   leaked (see canary check) but unnecessary; safe to drop.
3. `.env.production` is committed (public Supabase URL + anon key, by design and documented in the file).

## The 12 Sep "fix RLS recursion" commit — `ea8dbba`

*"Wire configurator brief form to Supabase and fix RLS recursion"*, 2026-09-12, adds
`supabase/migrations/20260912132622_configuro_inquiries_grants_and_indexes.sql` (plus the form/dashboard
changes in `src/`).

**The bug.** The admin dashboard's lead list failed with HTTP 500. Postgres aborted every read with
`42P17 infinite recursion detected in policy for relation "configuro_admins"`.

**Root cause.** The first migration (`20260701000000`) protected `configuro_admins` with a SELECT policy
whose `USING` clause was `exists (select 1 from public.configuro_admins where user_id = auth.uid())`, so
the policy queried **its own table**. Reading `configuro_admins` applies the policy; the policy's subquery
reads `configuro_admins`, which applies the policy again, and so on. Postgres detects the cycle and errors
out. Every inquiry policy (admin SELECT and UPDATE on `configuro_inquiries`) also runs
`exists (… from configuro_admins …)`, and that subquery is itself subject to `configuro_admins` RLS. So the
recursion took down the whole admin read path, not just the admin table.

**Fix.** Drop that policy and replace it with `"Configuro admins can read their own admin row"`:
`using ( user_id = (select auth.uid()) )`. The predicate references no table, so it cannot recurse. Since a
row *is* the admin grant, a member only needs to see their own row, and the inquiry policies' `exists()`
probes still resolve correctly: an admin finds their row, anyone else finds nothing. Trade-off: admins can
no longer list other admins via the API.

**Also in the same migration:** explicit Data API grants (`anon`: insert; `authenticated`:
select/insert/update on inquiries, select on admins); inquiry policies rewritten with `(select auth.uid())`
so it is evaluated once per statement, not per row; a `created_at desc` index for the dashboard's ordered
read; `set search_path = ''` on `set_updated_at()`; and the anon insert policy changed from
`with check (true)` to `status = 'new'` plus length caps on the free-text columns.

**Verified here:** `supabase/tests/rls.test.sql` fails with 42P17 on the pre-fix schema and passes on the
current one. That regression test now runs in both CI pipelines.
