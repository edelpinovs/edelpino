# Contributing

## Workflow

1. All work starts from an **issue** with acceptance criteria (templates: story, task or bug).
2. **Short branch** from an up-to-date `main`, with the issue number: `feat/12-sign-up`, `fix/45-local-time`, `docs/30-deploy-adr`, `chore/8-dependencies`.
3. **Commits** follow [Conventional Commits](https://www.conventionalcommits.org/): `feat(module): what it does`, `fix(module): what it fixes`. In English, imperative mood, lowercase. The `commit-msg` hook rejects messages that don't comply.
4. **Pull request** with the template filled in and `Closes #n` (one line per issue). The **PR title** also follows Conventional Commits, because with squash merging it becomes the commit on `main`.
5. **Green CI** and squash merge. Nobody pushes straight to `main` or uses `push --force` on shared branches.

### Commit types

| Type       | When                                    |
| ---------- | --------------------------------------- |
| `feat`     | New functionality                       |
| `fix`      | Bug fix                                 |
| `docs`     | Documentation only                      |
| `test`     | New or fixed tests                      |
| `refactor` | Internal change without behavior change |
| `perf`     | Performance improvement                 |
| `style`    | Formatting, no logic change             |
| `build`    | Dependencies or packaging               |
| `ci`       | GitHub Actions workflows                |
| `chore`    | Maintenance that fits none of the above |
| `revert`   | Reverts a commit                        |

A breaking change gets a `!` (`feat(api)!: ...`) or a `BREAKING CHANGE:` footer.

## Language

- **Docs, issues, PRs and commit descriptions:** English (the language chosen when the project was created with `npm run init`).
- **Code:** names and comments in English.
- **App texts:** in `src/i18n/dictionaries/`, one file per language (`en.json`, `es.json`). URLs start with the locale (`/en/...`, `/es/...`) and the browser's settings pick the language. To add a language: its JSON, its code in `src/i18n/config.ts` and its loader in `src/i18n/dictionaries.ts`.

## QA hat

Before merging, the PR is reviewed as QA, not as its author: walk through every acceptance criterion, try the case that should fail (signed out, another role, invalid data) and file whatever fails as a bug.

## Board

`Backlog → Ready → In progress → In review → Done` (plus `Blocked`). At most two items in progress. Create and load it with `python tools/github/board.py --apply`.

## Definition of Ready

- Verifiable acceptance criteria.
- Priority (`priority:must`, `should` or `could`) and module assigned.
- No pending external dependencies (if there are, label `external-dependency`).

## Definition of Done

- Acceptance criteria met and reviewed as QA.
- `npm run check` green: formatting, lint, types, tests with coverage and build (the same as CI).
- Tests for new logic in `src/lib` (a `*.test.ts` file next to the code).
- New app texts in every project language.
- Screens checked on desktop and mobile if the change is visual.
- Migration included if the database schema changes.
- Relevant decisions in [`docs/DECISIONS.md`](docs/DECISIONS.md) or in an [ADR](docs/adr/README.md).
- An entry in [`CHANGELOG.md`](CHANGELOG.md) if users notice the change.

## Labels

Defined in [`tools/github/labels.json`](tools/github/labels.json) and created with `python tools/github/configure_repo.py --apply`.

| Group             | Labels                                                          |
| ----------------- | --------------------------------------------------------------- |
| Type              | `type:epic`, `type:story`, `type:task`, `type:bug`, `type:docs` |
| Priority (MoSCoW) | `priority:must`, `priority:should`, `priority:could`            |
| Module            | `module:platform` and whatever each project defines             |
| Severity (bugs)   | `severity:critical`, `severity:major`, `severity:minor`         |
| State             | `blocked`, `external-dependency`                                |
| Automatic         | `dependencies` (Dependabot)                                     |

## Versions

Semantic versioning with `vMAJOR.MINOR.PATCH` tags. Each release closes its section in the [CHANGELOG](CHANGELOG.md) (_Keep a Changelog_ format).

## Secrets and data

- Never commit `.env` files or credentials: variables go in `.env.local` (see `.env.example`) and in the deployment settings.
- No real personal data in issues, PRs, screenshots or tests: use fictitious data.
- Report vulnerabilities as described in [`SECURITY.md`](SECURITY.md).
