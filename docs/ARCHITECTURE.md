# Architecture

## Architecture summary

LIVE Comment Desk is a desktop-first app using Electron for the native shell and Next.js for the UI.

```txt
Electron Main Process
  ├─ App lifecycle
  ├─ Native menus
  ├─ UserData paths
  ├─ Local storage adapter
  ├─ Diagnostics/recovery
  ├─ Optional TikTok connector worker
  └─ Internal Next server boot, if using bundled standalone

Electron Preload
  └─ Minimal typed IPC API

Renderer / Next.js UI
  ├─ First-run
  ├─ Operator Desk
  ├─ Reader Mode
  ├─ Settings
  └─ Diagnostics UI

Local Data Store
  ├─ JSONL event log
  ├─ Atomic JSON snapshots
  ├─ Exports
  └─ Imports
```

## Desktop shell

Normal users see only the Electron app window. If a local server is used internally, it binds to `127.0.0.1` on a random port and is invisible to users.

## Data flow

1. Source adapter emits `IncomingComment`.
2. Data store appends ingest event.
3. Viewer/comment indexes update.
4. Renderer receives update.
5. User starts batch.
6. Data store freezes snapshot.
7. Script renderer displays frozen batch.
8. User marks batch read.
9. Export/history update.

## Source adapters

All sources implement a common interface:

```ts
export interface CommentSourceAdapter {
  start(input: SourceStartInput): Promise<void>;
  stop(): Promise<void>;
  onComment(handler: (comment: IncomingComment) => void): void;
  onStatus(handler: (status: SourceStatus) => void): void;
}
```

Adapters:
- DemoSourceAdapter
- ManualSourceAdapter
- ImportSourceAdapter
- TikTokExperimentalAdapter
- Future adapters

## Renderer-state rule

Renderer may cache derived UI state, but persistence belongs to main/data store. Renderer does not write files directly.

## Scaling target

- 10,000 comments/session
- 1,000 unique viewers
- 500 comments/minute burst in simulation
- Virtualize Inbox and Queue
