export type SourceMode = "demo" | "manual" | "import" | "tiktok_experimental";
export type CommentSource = SourceMode;
export type CommentStatus = "unread" | "batched" | "read" | "skipped" | "hidden";
export type BatchStatus = "draft" | "active" | "completed" | "cancelled";
export type ScriptMode = "exact" | "condensed" | "host_rewrite";
export type SessionStatus = "idle" | "live" | "ended";
export type ConnectorState =
  | "idle"
  | "connecting"
  | "connected"
  | "waiting_for_live"
  | "disconnected"
  | "failed";

export type Session = {
  id: string;
  title?: string;
  sourceMode: SourceMode;
  creator?: string;
  status: SessionStatus;
  startedAt: string;
  endedAt?: string;
};

export type Viewer = {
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

export type Comment = {
  id: string;
  sessionId: string;
  viewerId: string;
  source: CommentSource;
  externalId?: string;
  text: string;
  normalized?: string;
  createdAt: string;
  receivedAt: string;
  status: CommentStatus;
  starred: boolean;
  batchId?: string;
};

export type ReadBatch = {
  id: string;
  sessionId: string;
  number: number;
  status: BatchStatus;
  cutoffTime: string;
  createdAt: string;
  completedAt?: string;
  scriptMode: ScriptMode;
  notes?: string;
  commentIds: string[];
};

export type ImportError = {
  id: string;
  sessionId: string;
  rawLine: string;
  reason: string;
  createdAt: string;
  resolved?: boolean;
};

export type IngestEvent = {
  id: string;
  sessionId: string;
  source: string;
  eventType: string;
  payload: unknown;
  receivedAt: string;
};

export type AppSettings = {
  displayDensity: "comfortable" | "compact";
  highContrast: boolean;
  reducedMotion: boolean;
  scriptMode: ScriptMode;
  tiktokCaptureEnabled: boolean;
  dataFolderHint?: string;
};

export type SessionState = {
  session: Session;
  viewers: Viewer[];
  comments: Comment[];
  batches: ReadBatch[];
  importErrors: ImportError[];
  connectorState: ConnectorState;
  connectorMessage?: string;
  updatedAt: string;
};

export type IncomingComment = {
  platform: "demo" | "manual" | "tiktok";
  source: CommentSource;
  externalId?: string;
  uniqueId: string;
  nickname?: string;
  avatarUrl?: string;
  text: string;
  timestamp: number;
  raw?: unknown;
};

export type ParsedLine =
  | { ok: true; uniqueId: string; text: string }
  | { ok: false; reason: string };

export type ManualIngestResult = {
  ingested: number;
  failed: ImportError[];
};

export const DEFAULT_SETTINGS: AppSettings = {
  displayDensity: "comfortable",
  highContrast: false,
  reducedMotion: false,
  scriptMode: "exact",
  tiktokCaptureEnabled: false,
};
