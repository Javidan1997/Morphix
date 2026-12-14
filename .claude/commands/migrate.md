---
description: Create a new Supabase migration (plus rollback and RLS tests) via the db-migrations subagent
argument-hint: "<what the migration should do, e.g. 'add a phone column to configuro_inquiries'>"
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(npm run test:db)
---

## Context
- Existing migrations: !`git ls-files supabase/migrations`
- Uncommitted DB changes: !`git status --short supabase docker/db`

## Task
The requested change is: **$ARGUMENTS**

If that is empty, ask the user what the migration should do and stop.

1. Launch the **db-migrations** subagent with the requested change, verbatim, and remind it to:
   create a *new* timestamped file in `supabase/migrations/`, write the rollback in
   `supabase/rollbacks/`, run its RLS checklist, extend `supabase/tests/`, and run
   `npm run test:db`.
2. When it returns, verify for yourself: the new files exist (`git status --short supabase`),
   no committed migration was modified (`git diff --name-only -- supabase/migrations` must be
   empty), and run `npm run test:db` once more.
3. Report to the user: the files created, the RLS checklist result, the test:db summary, and the
   reminder that **applying it to the hosted Supabase project is their step** (e.g.
   `supabase db push` after review) — never do it yourself.
