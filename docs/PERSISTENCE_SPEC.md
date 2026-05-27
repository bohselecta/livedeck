# Persistence Spec

## Decision

For desktop v1, prefer JSONL + atomic JSON snapshots over Prisma/SQLite.

Reason: distribution reliability across macOS, Windows, and Linux matters more than SQL elegance for the first community app.

## Data location

Use Electron:

```ts
app.getPath("userData")
```

Then create:

```txt
<userData>/live-comment-desk/
  sessions/
  exports/
  logs/
  diagnostics/
  settings.json
```

Never write user data into:
- app bundle
- resources folder
- install directory
- project source directory in packaged app

## Storage model

For each session:

```txt
sessions/<sessionId>/
  session.json
  events.jsonl
  snapshot.json
  exports/
```

### events.jsonl

Append-only event stream.

Event examples:
- session.created
- comment.ingested
- viewer.updated
- batch.created
- batch.completed
- comment.skipped
- import.error
- source.status

### snapshot.json

Compact current state for fast loading.

Write atomically:
1. Write `snapshot.json.tmp`
2. Flush if possible
3. Rename to `snapshot.json`

## Rebuild on startup

If snapshot is missing/corrupt:
1. Rebuild from `events.jsonl`.
2. Write new snapshot.
3. Log recovery event.
4. Do not delete source events.

## SQLite/Prisma option

Only keep Prisma/SQLite if packaged app tests prove:
- macOS arm64
- macOS x64
- Windows x64
- Linux x64
- migrations run safely
- engines are packaged correctly
- no native module rebuild trap

If not proven, use JSONL/snapshot for v1.

## Data limits

Must handle:
- 10,000 comments per session
- 1,000 unique viewers
- 500 comments/minute demo burst

## Export

Export formats:
- JSON session
- CSV comments
- Markdown read batches

## Privacy

Default diagnostics do not include full comment text unless user explicitly checks "include session data."
