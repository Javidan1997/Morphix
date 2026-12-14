---
description: Pre-ship gate — lint, typecheck, test, (db tests), Docker image build, then a summary. Never pushes.
argument-hint: "[--skip-docker]"
allowed-tools: Bash(npm run lint), Bash(npm run typecheck), Bash(npm test), Bash(npm run test:db), Bash(docker compose build:*), Bash(docker image ls:*), Bash(git diff:*), Bash(git status:*), Bash(git branch:*), Bash(git log:*)
---

## Context
- Branch: !`git branch --show-current`
- Working tree: !`git status --short`
- Changed vs main: !`git diff --stat main`

## Task
Run each gate below **in order**, one Bash call per gate, and record the result. Keep going after
a failure so the summary is complete, but never mark a failed gate as passed.

| # | Gate | Command |
|---|------|---------|
| 1 | Lint (syntax + secrets) | `npm run lint` |
| 2 | Typecheck | `npm run typecheck` |
| 3 | Unit tests | `npm test` |
| 4 | DB / RLS tests — only if the diff vs main touches `supabase/` or `docker/db/` | `npm run test:db` |
| 5 | Docker image — skip if `$ARGUMENTS` contains `--skip-docker` | `docker compose build web` |

After gate 5, report the image size with `docker image ls configuro-site:local`.

## Summary
Finish with a table: gate, status (pass / FAIL / skipped + reason), and for failures the first
relevant error lines. Then one line: **Ready to ship** only if every non-skipped gate passed,
otherwise **Not ready** with the blocking gates listed.

Do not commit, push, tag, deploy, or run anything against hosted Supabase. Shipping (push/PR/
deploy) is the user's decision after reading this summary.
