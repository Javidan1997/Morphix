# CLAUDE.md — Configuro (configuro.studio)

Marketing site + portfolio for **Configuro**, a studio selling 3D product configurators and
Shopify templates. One Vite build produces the main React site, several standalone 3D demo apps,
and static demos rendered from a Shopify theme. Leads from site forms land in Supabase; an admin
dashboard (`/admin`) reads them. Deployed to **GitHub Pages** (`.github/workflows/deploy-pages.yml`,
push to `main`); `vercel.json` mirrors the routing for Vercel.

## Stack (versions from package-lock.json)
- Node 22 (CI + Docker), npm, ESM everywhere (`"type": "module"`, scripts are `.mjs`)
- React 19.2 + react-router-dom 7.13, Vite 6.4 (+ @vitejs/plugin-react 4.7), three 0.183
- TypeScript 5.9 — **only** in `src/twincore` and `src/motor-01` (strict, `noEmit`)
- Supabase: Postgres + Auth + one Edge Function (Deno). **No supabase-js**: all calls are plain
  `fetch` to `/rest/v1` and `/auth/v1` in `src/admin/supabaseClient.js`
- Shopify Online Store 2.0 theme rendered locally with liquidjs 10 for the public demos
- Tooling: puppeteer-core (browser checks), sharp, ffmpeg-static. **No ESLint, no Prettier.**

## Architecture map
| Path | What lives there |
|---|---|
| `index.html`, `src/main.jsx`, `src/App.jsx` | Main site SPA; routes in `App.jsx` |
| `src/pages/`, `src/components/` | Site pages (Home, Services, Work, Pricing, Contact…) and admin pages (`Admin*.jsx`) |
| `src/admin/` | Admin auth (`auth.js`, `AdminAuthContext.jsx`), Supabase REST client, inquiry mapping (`supabaseInquiries.js`), ERPNext sync call |
| `src/locales/` | Copy in `en`, `ru`, `tr`, `az`; SEO per route in `seo.js` |
| `src/data/` | Static content (projects, insights, template gallery) |
| `pergola.html`, `src/pergola/` | `/pergola-configurator`: separate entry, SSR-prerendered (`entry-server.jsx`), lead form → `submitLead.js` |
| `twincore/`, `src/twincore/` | TWINCORE digital twin (TS) |
| `templates/motor-01|motor-02|keys-01/`, `src/<same>/` | Standalone configurator demos (motor-01 is TS; the others JS) |
| `new-year/`, `after-hours/`, `src/<same>/` | Standalone experiences |
| `shopify/theme/` | The Shopify theme (upload/zip). `shopify/src/` = viewer sources built *into* `theme/assets` |
| `scripts/` | Build helpers (`prerender.mjs`, `templates/build-demos.mjs`), checks, tests, `lint.mjs` |
| `supabase/migrations/` | SQL migrations, `<UTC yyyymmddhhmmss>_<snake_name>.sql` |
| `supabase/functions/erpnext-sync/` | Edge Function: inquiry → ERPNext lead/quotation (`verify_jwt = false`) |
| `supabase/tests/`, `docker/db/` | RLS tests + local Postgres shim (`npm run test:db`) |
| `api/erpnext-sync.js` | Vercel-function twin of the Edge Function |
| `public/` | Static media copied as-is (large: videos, GLBs) |

Every standalone app is a separate HTML entry: register it in `vite.config.js`
(`rollupOptions.input`) **and** add the route to `vercel.json`. Pages serves `dist/<dir>/index.html`.

## Data model (Supabase, schema `public`)
- `configuro_inquiries` — one row per lead. Columns: `id uuid`, `created_at`, `updated_at`
  (trigger `set_updated_at`), `status` ∈ `new|reviewing|scheduled|archived`, `source`, `full_name`,
  `email`, `company`, `website`, `product_name`, `budget`, `timeline`, `brief`, `metadata jsonb`.
  Form-specific data (meeting slots, timezone, saved configuration, attribution, preview PNG) goes
  in `metadata`, not new columns. JS ↔ row mapping: `toSupabaseInquiry` / `fromSupabaseInquiry`.
- `configuro_admins(user_id → auth.users)` — a row **is** the admin grant.

## Auth / RLS rules — settled, do not re-decide
1. `anon` may only **INSERT** inquiries, with `status = 'new'` and the length caps in the
   `20260912132622` policy. `anon` never SELECTs leads or admins.
2. Admin = authenticated user with a row in `configuro_admins`. Admins SELECT + UPDATE inquiries.
   There is **no DELETE** path; archive via `status = 'archived'`.
3. The `configuro_admins` policy is `user_id = (select auth.uid())` (own row only). **Never query
   a table from inside its own policy** — that caused the 42P17 infinite-recursion outage fixed in
   `ea8dbba`. If several tables need an "is admin" check, use a `security definer` function with
   `set search_path = ''`, not a self-referencing policy.
4. Always write `(select auth.uid())`, never bare `auth.uid()`, in policies (per-statement eval).
5. Grants are explicit and least-privilege; RLS stays enabled on every `public` table
   (`npm run test:db` fails otherwise).
6. Admin sign-in is Supabase Auth password grant (`signInWithSupabase`). The local
   `VITE_ADMIN_EMAIL/PASSWORD` login works **only** when `import.meta.env.DEV`; keep it that way.
7. Browser code may only hold the Supabase URL + anon key. service_role keys and ERPNext
   credentials live in Edge Function secrets / Vercel env, never in `VITE_*` or the repo.

Env var names (values are in `.env*`, which you must not read): `VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`, `VITE_ERPNEXT_SYNC_URL`, `VITE_ADMIN_EMAIL`, `VITE_ADMIN_PASSWORD`,
`VITE_GTM_ID`, `VITE_GA4_ID`, `VITE_GOOGLE_ADS_ID`, `VITE_GOOGLE_ADS_LEAD_LABEL`, and server-side
`ERPNEXT_BASE_URL`, `ERPNEXT_API_KEY`, `ERPNEXT_API_SECRET`, `ERPNEXT_API_TOKEN`, `ERPNEXT_*`.

## Commands
```bash
npm ci                    # install (Node 22)
npm run dev               # Vite dev server (also renders /shopify-templates/* live)
npm run build             # client + SSR prerender + Shopify demos → dist/ (~2 min, ~350 MB)
npm run serve:pages       # serve dist/ exactly like GitHub Pages (port 4173)
npm run lint              # syntax parse + committed-secret scan (NOT a style linter)
npm run typecheck         # tsc for twincore + motor-01
npm test                  # node:test unit suites (twincore telemetry, motor-01 configuration)
npm run test:db           # Docker: fresh Postgres, apply all migrations, run supabase/tests/*.sql
npm run check:twincore    # puppeteer browser check; needs BASE=<dev url> CHROMIUM_PATH=<chrome>
npm run check:motor-01    # same, for motor-01
npm run theme:maison-08   # rebuild generated shopify/theme/assets/maison-08-*.js
npm run theme:viewer      # rebuild generated shopify/theme/assets/shadeline-viewer.js
docker compose up --build web   # production image on http://localhost:8080
```
Migrations: create `supabase/migrations/<UTC timestamp>_<name>.sql` (or use `/migrate`), run
`npm run test:db`. Applying to the hosted project is done by the user, never by the agent.

## Conventions observed in the code
- Match the file you are in. Main site (`src/*.jsx`, `src/admin`, `scripts`): double quotes,
  semicolons, 2-space indent. TS apps (`src/twincore`, `src/motor-01`): single quotes, compact.
- Function components + hooks only; no state library; context lives in `src/admin/*Context.jsx`.
- Plain CSS files (`styles.css`, `cinematic.css`, per-app `styles.css`); no CSS-in-JS/Tailwind.
- Comments explain *why* (see file headers in `submitLead.js`, `auth.js`, the migrations).
- Network calls throw on non-2xx; best-effort side effects (CRM sync) `.catch` + `console.warn`.
- Tests: `node:test` + `node:assert/strict`, in `scripts/<app>/*.test.mts`, importing source with
  explicit `.ts` extensions; run via `--experimental-strip-types`. Add new suites to `npm test`.
- Migrations are commented like `20260912132622_…`: numbered sections, each saying why.
- Commits: imperative subject (“Add…”, “Fix…”), body explains the why; small, logical commits.

## Never do
- Change the schema without a new migration file; **never edit a committed migration**.
- Disable or weaken RLS, add `using (true)` / `with check (true)` for `anon`, or grant `anon` SELECT.
- Put secrets in code, `VITE_*` vars, commits or logs; read/print/copy any `.env*` file.
- Run anything against the hosted Supabase project (`supabase db push`, `--linked`, remote psql).
- Edit generated files: `dist/`, `dist-ssr/`, `package-lock.json` (use npm),
  `shopify/theme/assets/maison-08-*.js`, `shopify/theme/assets/shadeline-viewer.js`.
- Add a dependency, ESLint/Prettier config, or supabase-js without the user asking.
- `rm -r`, force-push, `git reset --hard`, or push at all unless asked.
- Touch `Projects/`, `redesign/`, `tmp/`, `output/`, `phuket-3d/` — local, untracked work.

## Definition of done
`npm run lint`, `npm run typecheck` and `npm test` pass (plus `npm run test:db` when anything in
`supabase/` changed, and `npm run build` when entries/routes/build scripts changed). New behaviour
in `src/twincore` / `src/motor-01` has a test. State plainly anything you could not run.

Hooks in `.claude/settings.json` enforce part of this automatically — see `SETUP-NOTES.md`.
