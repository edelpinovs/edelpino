# ADR-0001 · Base stack

- State: accepted
- Date: YYYY-MM-DD
- Issue:

## Context

New projects share Next.js, TypeScript and Vercel deployment, sometimes with Supabase. Starting each one from scratch repeats the same setup and leaves gaps (no tests, no formatting, no commit validation).

## Options

- Start with `create-next-app` and add the rest by hand in every project.
- An in-house template with the workflow already configured.

## Decision

In-house template: Next.js (App Router) with strict TypeScript, Next's ESLint rules + Prettier, Vitest with minimum coverage on `src/lib` and `src/i18n`, Conventional Commits validated with commitlint (local hook and CI), GitHub Actions CI and monthly Dependabot.

The app is multilingual from the start, without libraries: `/[lang]` routes, JSON dictionaries and browser language detection, as the official Next.js guide recommends. If a project needs complex plurals or formatting, it switches to `next-intl` with its own ADR. Code is written in English; documentation in the project's language.

Supabase is not installed: add it when the project needs it (see `.env.example`).

## Consequences

- Every new project starts with the same checks and the same way of working.
- Major versions of Next, React or TypeScript are upgraded by hand, with their own issue.
