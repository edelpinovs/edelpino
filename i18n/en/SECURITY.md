# Security

## Reporting a vulnerability

Don't open a public issue. Use **Security → Report a vulnerability** in this repository (public repos) or contact the maintainer directly.

## Rules

- No secrets in the repository: variables go in `.env.local` (see `.env.example`) and in the deployment settings.
- Server keys (for example `SUPABASE_SERVICE_ROLE_KEY` or API tokens) never reach the browser or `NEXT_PUBLIC_*` variables.
- Tests, screenshots, issues and PRs use fictitious data only.
- If a credential is committed by mistake, rotate it immediately; removing it from history is not enough.
