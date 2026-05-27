# Build Decisions

## Decision 1: Desktop-first

The community audience should download an app, not run a web app.

## Decision 2: Electron

Electron is selected because the app needs a native-feeling cross-platform shell, Node-side connector capability, filesystem storage, installers, native menus, diagnostics, and packaging.

## Decision 3: JSONL/snapshot storage for v1

Prisma/SQLite can return later. Desktop packaging reliability comes first.

## Decision 4: Manual Mode first

TikTok Capture is experimental. Manual Mode is the actual reliable product.

## Decision 5: AI optional

The app must create useful exact scripts without AI.
