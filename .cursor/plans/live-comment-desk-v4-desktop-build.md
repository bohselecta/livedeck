# LIVE Comment Desk v4 Desktop Build Plan

## Spec → Implementation Map

| Spec | Implementation |
|------|----------------|
| PRODUCT_SPEC.md | First-run, Demo/Manual/Import/TikTok modes, core workflow |
| ARCHITECTURE.md | Electron main + preload + Next renderer; adapter-based sources |
| DATA_MODEL.md | `lib/types.ts`, session state in snapshots |
| PERSISTENCE_SPEC.md | `lib/store/*` JSONL + atomic snapshot under userData |
| BATCH_SNAPSHOT_SPEC.md | `lib/batch/snapshot.ts` + tests |
| INGESTION_SPEC.md | `lib/parser/manual.ts`, demo/import adapters |
| OPERATOR_UX_SPEC.md | `app/desk`, Inbox/Queue/Script panels |
| DESIGN_SYSTEM.md | `app/globals.css` tokens, density/contrast modes |
| API_CONTRACTS.md | `electron/preload.ts`, `electron/ipc/*`, zod schemas |
| DESKTOP_DISTRIBUTION.md | `electron-builder.yml`, pack scripts |
| SECURITY_SPEC.md | Electron hardened defaults, IPC validation |
| ACCEPTANCE_CRITERIA.md | Verification gates in Phase 13 |

## Architecture

```txt
Electron Main
  ├─ DataStore (JSONL + snapshot, userData path)
  ├─ Source adapters (demo, manual, tiktok stub)
  ├─ Internal Next standalone server (127.0.0.1, random port)
  └─ IPC handlers (zod-validated)

Preload (contextBridge)
  └─ window.liveCommentDesk typed API

Next.js Renderer
  ├─ /welcome — first-run
  ├─ /desk — Operator Desk (3-column)
  ├─ /reader — Reader Mode
  ├─ /history — Session history
  ├─ /settings — Settings
  └─ /recovery — Diagnostics/recovery
```

**Invariant:** Manual Mode + Demo Mode work if TikTok Capture fails.

## Build Phases

| Phase | Scope |
|-------|--------|
| 0 | Plan (this file) |
| 1 | Scaffold Next/TS/Tailwind/Electron, package scripts |
| 2 | Data model, JSONL, snapshots, settings, export |
| 3 | Manual parser, Demo Mode, Import |
| 4 | Operator Desk UI |
| 5 | Batch snapshot, mark read, undo |
| 6 | Reader Mode, keyboard shortcuts |
| 7 | TikTok experimental adapter (stub/graceful failure) |
| 8 | Electron shell, preload IPC, menus |
| 9 | electron-builder packaging |
| 10 | Diagnostics, recovery, open data folder |
| 11 | Tests (vitest + playwright smoke) |
| 12 | CI workflow, docs updates |
| 13 | Run verify, lint, typecheck, test, build, pack |

## Files to Create/Update

### New application core
- `package.json`, `pnpm-lock.yaml`, `tsconfig.json`, `next.config.ts`, `tailwind.config.ts`
- `lib/types.ts`, `lib/parser/manual.ts`, `lib/batch/snapshot.ts`, `lib/batch/mark-read.ts`
- `lib/store/data-store.ts`, `lib/store/events.ts`, `lib/store/snapshot-io.ts`
- `lib/export/session.ts`, `lib/sources/demo.ts`, `lib/sources/tiktok-stub.ts`
- `electron/main.ts`, `electron/preload.ts`, `electron/server.ts`, `electron/ipc/handlers.ts`
- `app/**`, `components/**`
- `tests/**`, `vitest.config.ts`, `playwright.config.ts`
- `electron-builder.yml`, `scripts/smoke-desktop.ts`

### Docs (update as built)
- `README.md`, release checklists, `docs/QA_MATRIX.md`, etc.

## Verification Commands

```bash
pnpm install
pnpm lint
pnpm typecheck
pnpm test
pnpm build:web
pnpm verify
pnpm desktop:dev          # dev smoke
pnpm test:desktop         # electron boot smoke
pnpm desktop:pack         # current OS artifact
python3 scripts/verify_build.py
```

## Known Risks

| Risk | Mitigation |
|------|------------|
| Next standalone + Electron packaging path issues | Test `desktop:pack` on current OS; document paths |
| TikTok API breakage | Stub adapter; never crash; Manual Mode message |
| Unsigned macOS gatekeeper | Document unsigned alpha; signing secrets optional |
| Space shortcut while typing | Guard on focused input elements |
| Active batch mutation by new comments | Freeze at cutoff; tests |
| Prisma/native modules in pack | Avoid; JSONL only for v1 |

## Manual/Demo Invariant

TikTok adapter is isolated behind kill-switch. On any failure: show user message, preserve session, Manual Mode remains available. Demo uses bundled `seed/demo-comments.csv` only.
