# API / IPC Contracts

## Principle

Renderer cannot access filesystem or Node directly. Use typed validated IPC.

## Suggested IPC API

```ts
window.liveCommentDesk = {
  app: {
    getVersion(): Promise<string>;
    openDataFolder(): Promise<void>;
    exportDiagnostics(options): Promise<DiagnosticsResult>;
  },
  sessions: {
    create(input): Promise<Session>;
    list(): Promise<Session[]>;
    load(sessionId): Promise<SessionState>;
    delete(sessionId): Promise<void>;
    export(sessionId, format): Promise<ExportResult>;
  },
  comments: {
    ingestManual(sessionId, text): Promise<ManualIngestResult>;
    star(commentId, starred): Promise<void>;
    skip(commentId): Promise<void>;
  },
  batches: {
    startCatchUp(sessionId): Promise<ReadBatch>;
    markRead(batchId): Promise<void>;
    undoLastRead(batchId): Promise<void>;
    cancel(batchId): Promise<void>;
  },
  sources: {
    start(input): Promise<SourceStatus>;
    stop(sessionId): Promise<void>;
    status(sessionId): Promise<SourceStatus>;
  }
};
```

## Validation

Every IPC payload is validated with zod or equivalent.

## Navigation

Block arbitrary navigation. External links open in default browser only after URL validation.
