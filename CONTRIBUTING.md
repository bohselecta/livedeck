# Contributing to LIVE Comment Desk

Thank you for helping improve LIVE Comment Desk. This project is open source under the [MIT License](LICENSE).

## Getting started

1. Fork and clone the repository.
2. Install [Node.js 22+](https://nodejs.org/) and [pnpm](https://pnpm.io/).
3. Run:

```bash
pnpm install
pnpm verify
pnpm desktop:dev
```

## What to work on

- **Manual Mode** and **Demo Mode** are the reliable core — keep them working in every change.
- **TikTok Capture** is experimental; failures must not break the app.
- Follow existing patterns in `lib/`, `electron/`, and `app/`.
- Read `AGENTS.md` and `docs/` for product and architecture rules.

## Pull requests

1. Create a focused branch from `main`.
2. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm verify` before opening a PR.
3. Describe user-visible behavior and how you tested it (OS, packaged vs dev).
4. Do not commit secrets (signing certs, API keys, `.env` files).

## Reporting issues

Include OS version, app version, whether you used a packaged build or dev mode, and steps to reproduce. Use **Recovery → Export diagnostics** when possible (opt in to session data only if you are comfortable sharing it).

## Code of conduct

Be respectful and constructive. This tool is built for creators under live pressure — keep discussions practical and kind.
