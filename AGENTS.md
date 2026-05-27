# AGENTS.md — LIVE Comment Desk

## Role

You are building a production desktop app for non-technical creators. Treat product reliability, legibility, and install simplicity as more important than clever architecture.

## Priorities

1. The normal user never sees localhost or a browser.
2. Manual Mode and Demo Mode always work.
3. Frozen catch-up batches are correct.
4. Data is stored locally and safely.
5. The app is secure by default.
6. Desktop packaging is real, not theoretical.
7. TikTok Capture is optional and experimental.
8. AI is optional and never replaces original comments.

## Coding rules

- TypeScript strict mode.
- Avoid `any`.
- Use zod or equivalent for IPC/API payload validation.
- Keep platform-specific code isolated.
- Keep TikTok connector isolated behind a source adapter.
- Use virtualized lists for large comment queues.
- Use atomic writes for local snapshots.
- Do not write user data inside the app bundle.
- Use Electron `app.getPath("userData")` for persistent app data.
- Do not expose Node to the renderer.
- Do not use renderer filesystem access.
- Keep preload API minimal and typed.

## Project rules

- Ask for a plan first, then implement.
- Keep commits/changes phase-sized.
- Run tests after each phase.
- Update docs when implementation changes behavior.
- Do not claim "done" unless `scripts/verify_build.py` passes.

## User model

The target user is great at livestreaming, AI video, story, community, performance, and taste. They may not be comfortable with terminals, localhost, package managers, or developer setup. Treat installation and recovery as part of the product, not afterthoughts.
