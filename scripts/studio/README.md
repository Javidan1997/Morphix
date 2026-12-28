# Configuro Studio homepage

The site is English only for now. The homepage sections with moving parts live in `src/home/`:

- `hinge.js` animates the hero photo with a small WebGL shader. The photo itself is a normal image underneath, so it stays when WebGL is missing or the visitor prefers reduced motion.
- `Configurator.jsx` and `stage.js` are the live pergola. They use the same geometry as `/pergola-configurator` and load when the panel is near the screen. The photo shows until the scene is ready.
- `FilmDemo.jsx` plays a short product film with the same `stage.js`. Its shots, camera and timing are the `SHOTS` list at the top.
- `AskDemo.jsx`, `Showroom.jsx`, `FeedDemo.jsx`, `PosDemo.jsx` and `Workflow.jsx` are simulations with sample data, and say so on the page. They never call ChatGPT, store a lead or send email.

Demos that play by themselves stop at the first touch and do not start with reduced motion.

Motion between and around the sections is in `src/pages/motion.css`:

- `Louvers` in `PageParts.jsx` are the slats that close over the end of a section. Add them as the first child of a section with its own dark or light background. The section above needs at least `--gap` of space at its end.
- `Scene.jsx` is the group of pictures that opens to the full screen.
- `src/pageTurn.js` animates links between pages with View Transitions. The element marked `data-picture` on the next page receives the picture that was clicked.
- `src/pointer.js` shows a label next to the mouse over anything with `data-cursor`, and leans the main buttons toward it.

Everything is complete without this motion. It is off with reduced motion, and browsers without scroll-linked animation show the still layout.

The case studies under `/work/` come from `src/data/caseStudies.js`. Entries with `example: true` are scenarios, not client work, and the site says so wherever they appear. The pages under `/services/` come from `src/data/servicePages.js`, and Javidan's background on `/about/` from `src/data/founder.js`. Photos in `public/studio/astra/` are concept images from the design, not pictures of clients or their products.

All briefs go through `/contact/`. A link can preselect a service and fill in text: `/contact/?topic=shopify&notes=...`. The form keeps the `home-form` source because the email trigger only handles that one.

Reviews, facts, packages and prices from Upwork live in `src/data/upwork.js`. They are a copy, not a live feed, because Upwork has no public review API for websites. Update that file when a review arrives or a listing changes. Keep reviews word for word.

Every public page shares this design: `src/components/SiteChrome.jsx` holds the header and footer, `src/components/PageParts.jsx` the shared sections, and `src/pages/studio.css` and `src/pages/pages.css` the styles. The admin keeps its own layout.

## How to run

Use Node 22.12+ and the repository lockfile. The local review used Node 24.24, Vite 6.4.1, React 19.2.4, Puppeteer Core 24.43.1 and PGlite 0.6.4. Run from the repository root.

1. Run `npm ci`.
2. Run `npm install --no-save --package-lock=false @electric-sql/pglite@0.6.4 prettier@3.10.3` for the extra local tests.
3. On Linux and macOS run `cp scripts/studio/.env.example .env.studio-test.local`. On Windows PowerShell run `Copy-Item scripts/studio/.env.example .env.studio-test.local`. Use a fresh checkout to avoid overwriting any existing test settings.
4. Run `npm run dev -- --mode studio-test --host 127.0.0.1 --port 4185 --strictPort`. The example deliberately uses an invalid destination. The browser test intercepts requests and simulates errors and success.
5. In another terminal set CHROME_PATH to Chrome or Chromium. Use `export CHROME_PATH=/usr/bin/chromium` on Linux, `export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` on macOS or `$env:CHROME_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"` in Windows PowerShell.
6. Run `node scripts/studio/test-home.mjs`, `node scripts/studio/test-pages.mjs`, `node scripts/studio/test-motion.mjs` and `node scripts/studio/test-mail.mjs`. The database test runs the trigger and worker in a disposable Postgres instance. It replaces Vault, pg_net and cron, and sends no mail.
7. Check formatting with `npx prettier --check src/pages/Home.jsx "src/home/*.jsx" "src/pages/studio*" "scripts/studio/*.mjs"`. Run `npm run build` in a complete checkout with all models and theme assets before releasing.

## Enable lead notifications before releasing the homepage

GitHub Pages serves the frontend. The existing public Supabase project URL and anon key identify the project's database. No server key belongs in GitHub Pages. The existing ERPNext sync runs after an acknowledged insert. The new form keeps the visitor's information in memory and displays success after durable storage. Email is asynchronous.

1. In the existing production Supabase project, confirm both previous configuro_inquiries migrations and the insert-only anonymous grants are present. Enable Vault, pg_net and pg_cron. Keep studio_mail, net and vault out of the exposed API schemas and restrict direct access to the network queue and Vault to trusted administrators.
2. Verify configuro.studio in Resend, authorize leads@configuro.studio and create a sending-only API key limited to this domain. Store its value in Supabase Vault under `configuro_resend_key`. Do not put it in a SQL history, VITE variable or client bundle. Account and DNS access are required. Resend will process the contact information and brief. Review the site's privacy disclosure and provider terms before activation.
3. Execute only [the new migration](../../supabase/migrations/20261222000000_homepage_mail.sql) once as project owner in a transaction. The trigger only handles new home-form rows. Existing rows are untouched. The job checks for work every minute. Verify the job before deploying the frontend. The GitHub Pages workflow runs on main/master and does not apply migrations.
4. Check the preview. Merge the reviewed branch to main when ready. Verify the Pages deployment and submit one authorized smoke brief with a unique reference via /?utm_source=launch-check. Ensure it appears in Admin, then check hello@configuro.studio for the same reference. Verify Reply-To, language and campaign. This test may also create an ERPNext record.
5. A Gmail filter for `subject:"[Configuro lead]"` can group these requests. The subject uses a short reference and the body includes the full UUID. Check inbox delivery separately from API acceptance.

## Operations and safeguards

Only the fixed studio address receives plain text. Form values cannot override the destination or the provider URL. There is no visitor login cookie or dynamic SQL. Database validation limits sizes, rejects newlines in the reply address and caps submissions per address. A hidden field filters basic bot autofill. Before a high-traffic launch use server-side bot verification and IP limits if spam appears. Anonymous inserts remain possible outside the UI. Monitor provider quotas and the backlog.

```sql
select inquiry_id, created_at, attempts, next_try, last_status, accepted_at
from studio_mail.outbox where accepted_at is null
order by created_at limit 50;

select jobname, active from cron.job where jobname='configuro-homepage-mail';
```

The worker dispatches at most two messages per minute. A missing key leaves the queue intact. A 401 or 403 warrants checking the key and verified domain. For 429 check provider limits. Six unsuccessful attempts stop retries. Check provider logs before requeuing, particularly after the 24-hour deduplication window. Never bulk replay without checking delivery. Use the specific UUID to reset attempts and next_try after diagnosis.

To pause delivery without deleting inquiries run `select cron.unschedule('configuro-homepage-mail');`. Restore scheduling with the last line of the migration. Reverting the frontend alone leaves the queue running.

[Supabase pg_net](https://supabase.com/docs/guides/database/extensions/pg_net) · [Vault](https://supabase.com/docs/guides/database/vault) · [Resend email API](https://resend.com/docs/api-reference/emails/send-email) · [Idempotency](https://resend.com/docs/dashboard/emails/idempotency-keys)

## Search

Page titles and structured data live in `src/locales/seo.js`. Guides are listed in `src/data/insights.js`, with their text in `src/data/insightBodies.js`. The build writes each page as complete HTML, plus the sitemap, the RSS feed, the share images and `llms.txt`, a plain summary for AI tools. When the text of a service page or case study changes, set its `updated` date, which goes into the sitemap. `npm run check:seo` checks the result and runs before every deploy. Internal links use `pageHref`, so they never point at a redirect.
