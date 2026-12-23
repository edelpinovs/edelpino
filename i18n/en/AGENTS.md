# Rules for coding agents

Policy for every coding agent (Claude Code, Codex, Copilot, Cursor or other) working in this repository. The person using it is accountable for what it delivers. Details are in [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Git and pull requests

- Work from an issue and meet its _Done when_ list or its acceptance criteria.
- One branch per issue from an up-to-date `main`: `feat/<n>-<topic>`, `fix/<n>-<topic>`, `docs/<n>-<topic>`.
- Commits and PR title follow Conventional Commits in English: `feat(module): what it does`.
- **Never** push to `main`, `push --force` or merge a PR: a person decides that.
- The PR description uses the template and includes `Closes #<n>`, one line per issue.
- Don't commit files unrelated to the task (`.vscode/`, `.claude/settings.local.json`, generated files, `.env*`).
- Don't skip the hooks (`--no-verify`).

## Before saying "done"

Run `npm run check` and show the result: it is the same set of checks CI runs. If something fails, say so with the output; don't disable the rule, lower the coverage threshold or skip the test. Say what you couldn't test (for example, the screen in a browser).

## Code

- Strict TypeScript: no `any` or `@ts-ignore` without a written reason next to it.
- Logic goes in `src/lib` with its `*.test.ts` test; components and routes in `src/app` only use it.
- Server keys never go in `NEXT_PUBLIC_*` variables or in browser code.
- Variable, function and file names and code comments in English.
- No user-facing text is written in a component: it goes in `src/i18n/dictionaries/*.json`, with the same key in every language (`dictionaries.test.ts` checks it).

## Decision log

When something is agreed, add it to [`docs/DECISIONS.md`](docs/DECISIONS.md) with date, reason and origin. A decision is never edited: it is replaced by another row.
