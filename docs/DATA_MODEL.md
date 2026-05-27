# Data Model

## Session

```ts
type Session = {
  id: string;
  title?: string;
  sourceMode: "demo" | "manual" | "import" | "tiktok_experimental";
  creator?: string;
  status: "idle" | "live" | "ended";
  startedAt: string;
  endedAt?: string;
};
```

## Viewer

```ts
type Viewer = {
  id: string;
  sessionId: string;
  uniqueId: string;
  nickname?: string;
  avatarUrl?: string;
  starred: boolean;
  muted: boolean;
  createdAt: string;
  updatedAt: string;
};
```

## Comment

```ts
type Comment = {
  id: string;
  sessionId: string;
  viewerId: string;
  source: "demo" | "manual" | "import" | "tiktok_experimental";
  externalId?: string;
  text: string;
  normalized?: string;
  createdAt: string;
  receivedAt: string;
  status: "unread" | "batched" | "read" | "skipped" | "hidden";
  starred: boolean;
  batchId?: string;
};
```

## ReadBatch

```ts
type ReadBatch = {
  id: string;
  sessionId: string;
  number: number;
  status: "draft" | "active" | "completed" | "cancelled";
  cutoffTime: string;
  createdAt: string;
  completedAt?: string;
  scriptMode: "exact" | "condensed" | "host_rewrite";
  notes?: string;
  commentIds: string[];
};
```

## IngestEvent

```ts
type IngestEvent = {
  id: string;
  sessionId: string;
  source: string;
  eventType: string;
  payload: unknown;
  receivedAt: string;
};
```

## ImportError

```ts
type ImportError = {
  id: string;
  sessionId: string;
  rawLine: string;
  reason: string;
  createdAt: string;
};
```
