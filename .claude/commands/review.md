---
description: Review the current diff with the read-only code-reviewer subagent
argument-hint: "[git range, e.g. main...HEAD — default: branch vs main + uncommitted changes]"
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(git branch:*)
---

## Context
- Branch: !`git branch --show-current`
- Working tree: !`git status --short`
- Commits on this branch: !`git log --oneline main..HEAD`
- Files changed vs main (committed + uncommitted): !`git diff --stat main`

## Task
1. Decide the diff to review:
   - If `$ARGUMENTS` is non-empty, run `git diff $ARGUMENTS`.
   - Otherwise run `git diff main` (everything on this branch, committed or not). If the branch
     *is* `main`, use `git diff HEAD` (uncommitted changes only).
   If the diff is empty, say there is nothing to review and stop.
2. Launch the **code-reviewer** subagent. Pass it the complete diff text verbatim (it has no
   shell, so it cannot fetch the diff itself) and the list of changed files.
3. Relay its findings to the user unchanged in substance, most severe first, ending with its
   verdict. Do not fix anything unless the user asks.
