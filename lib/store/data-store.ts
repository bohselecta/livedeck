import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
import {
  applyMarkRead,
  applyUndo,
  clearUndoSnapshot,
  createUndoSnapshot,
  getUndoSnapshot,
  setUndoSnapshot,
} from "@/lib/batch/mark-read";
import {
  buildFrozenScript,
  flattenGroups,
  getActiveBatch,
  groupByViewer,
  selectUnreadForBatch,
  sortViewerGroups,
} from "@/lib/batch/snapshot";
import { normalizeUniqueId, parseCsvRow, parseManualText } from "@/lib/parser/manual";
import type {
  AppSettings,
  Comment,
  IncomingComment,
  ManualIngestResult,
  ReadBatch,
  Session,
  SessionState,
  SourceMode,
} from "@/lib/types";
import { DEFAULT_SETTINGS } from "@/lib/types";
import {
  appendEvent,
  readEvents,
  readSnapshot,
  writeSnapshotAtomic,
} from "./snapshot-io";

export class DataStore {
  private baseDir: string;
  private settings: AppSettings;
  private states = new Map<string, SessionState>();

  constructor(baseDir: string) {
    this.baseDir = baseDir;
    this.settings = this.loadSettings();
    this.loadAllSessions();
  }

  getBaseDir(): string {
    return this.baseDir;
  }

  getSettings(): AppSettings {
    return { ...this.settings };
  }

  updateSettings(partial: Partial<AppSettings>): AppSettings {
    this.settings = { ...this.settings, ...partial };
    this.saveSettings();
    return this.getSettings();
  }

  listSessions(): Session[] {
    const sessionsDir = path.join(this.baseDir, "sessions");
    if (!fs.existsSync(sessionsDir)) return [];
    return fs
      .readdirSync(sessionsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => {
        const state = this.states.get(d.name);
        return state?.session;
      })
      .filter((s): s is Session => !!s)
      .sort(
        (a, b) =>
          new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      );
  }

  loadSession(sessionId: string): SessionState | null {
    return this.states.get(sessionId) ?? null;
  }

  createSession(sourceMode: SourceMode, title?: string): SessionState {
    const now = new Date().toISOString();
    const session: Session = {
      id: uuidv4(),
      title: title ?? `Session ${new Date().toLocaleString()}`,
      sourceMode,
      status: sourceMode === "demo" ? "live" : "idle",
      startedAt: now,
    };
    const state: SessionState = {
      session,
      viewers: [],
      comments: [],
      batches: [],
      importErrors: [],
      connectorState: "idle",
      updatedAt: now,
    };
    this.states.set(session.id, state);
    this.persist(session.id);
    this.logEvent(session.id, "session.created", { session });
    return state;
  }

  deleteSession(sessionId: string): void {
    const dir = this.sessionDir(sessionId);
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
    this.states.delete(sessionId);
  }

  ingestComment(sessionId: string, incoming: IncomingComment): Comment {
    const state = this.requireState(sessionId);
    const now = new Date(incoming.timestamp || Date.now()).toISOString();
    const receivedAt = new Date().toISOString();
    const uniqueId = normalizeUniqueId(incoming.uniqueId);

    let viewer = state.viewers.find((v) => v.uniqueId === uniqueId);
    if (!viewer) {
      viewer = {
        id: uuidv4(),
        sessionId,
        uniqueId,
        nickname: incoming.nickname,
        avatarUrl: incoming.avatarUrl,
        starred: false,
        muted: false,
        createdAt: now,
        updatedAt: now,
      };
      state.viewers.push(viewer);
    } else {
      viewer.updatedAt = receivedAt;
      if (incoming.nickname) viewer.nickname = incoming.nickname;
    }

    const comment: Comment = {
      id: uuidv4(),
      sessionId,
      viewerId: viewer.id,
      source: incoming.source,
      externalId: incoming.externalId,
      text: incoming.text,
      createdAt: now,
      receivedAt,
      status: "unread",
      starred: false,
    };

    state.comments.push(comment);
    state.updatedAt = receivedAt;
    this.persist(sessionId);
    this.logEvent(sessionId, "comment.ingested", { comment });
    return comment;
  }

  ingestManual(sessionId: string, text: string): ManualIngestResult {
    const { parsed, failed } = parseManualText(text);
    const importErrors = failed.map((f) => ({
      id: uuidv4(),
      sessionId,
      rawLine: f.rawLine,
      reason: f.reason,
      createdAt: new Date().toISOString(),
    }));

    const state = this.requireState(sessionId);
    state.importErrors.push(...importErrors);

    let ingested = 0;
    for (const p of parsed) {
      this.ingestComment(sessionId, {
        platform: "manual",
        source: "manual",
        uniqueId: p.uniqueId,
        text: p.text,
        timestamp: Date.now(),
        raw: p.rawLine,
      });
      ingested++;
    }

    return { ingested, failed: importErrors };
  }

  ingestCsv(sessionId: string, csvText: string): ManualIngestResult {
    const lines = csvText.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) {
      return this.ingestManual(sessionId, csvText);
    }
    const headers = lines[0].split(",").map((h) => h.trim());
    let ingested = 0;
    const failed: ManualIngestResult["failed"] = [];

    for (let i = 1; i < lines.length; i++) {
      const row = lines[i].split(",").map((c) => c.trim());
      const parsed = parseCsvRow(row, headers);
      if (!parsed) {
        failed.push({
          id: uuidv4(),
          sessionId,
          rawLine: lines[i],
          reason: "Invalid CSV row",
          createdAt: new Date().toISOString(),
        });
        continue;
      }
      this.ingestComment(sessionId, {
        platform: "manual",
        source: "import",
        uniqueId: parsed.uniqueId,
        text: parsed.text,
        timestamp: parsed.timestamp
          ? new Date(parsed.timestamp).getTime()
          : Date.now(),
      });
      ingested++;
    }

    const state = this.requireState(sessionId);
    state.importErrors.push(...failed);
    return { ingested, failed };
  }

  resolveImportError(sessionId: string, errorId: string, text: string): void {
    const state = this.requireState(sessionId);
    const err = state.importErrors.find((e) => e.id === errorId);
    if (!err) return;
    const result = this.ingestManual(sessionId, text);
    if (result.ingested > 0) {
      err.resolved = true;
      this.persist(sessionId);
    }
  }

  starComment(sessionId: string, commentId: string, starred: boolean): void {
    const state = this.requireState(sessionId);
    const comment = state.comments.find((c) => c.id === commentId);
    if (comment) {
      comment.starred = starred;
      state.updatedAt = new Date().toISOString();
      this.persist(sessionId);
    }
  }

  starViewer(sessionId: string, viewerId: string, starred: boolean): void {
    const state = this.requireState(sessionId);
    const viewer = state.viewers.find((v) => v.id === viewerId);
    if (viewer) {
      viewer.starred = starred;
      viewer.updatedAt = new Date().toISOString();
      state.updatedAt = viewer.updatedAt;
      this.persist(sessionId);
    }
  }

  skipComment(sessionId: string, commentId: string): void {
    const state = this.requireState(sessionId);
    const comment = state.comments.find((c) => c.id === commentId);
    if (comment && comment.status === "unread") {
      comment.status = "skipped";
      state.updatedAt = new Date().toISOString();
      this.persist(sessionId);
      this.logEvent(sessionId, "comment.skipped", { commentId });
    }
  }

  startCatchUp(sessionId: string): ReadBatch {
    const state = this.requireState(sessionId);
    const existing = getActiveBatch(state.batches);
    if (existing) {
      throw new Error("ACTIVE_BATCH_EXISTS");
    }

    const cutoffTime = new Date().toISOString();
    const eligible = selectUnreadForBatch(state.comments, cutoffTime);
    if (eligible.length === 0) {
      throw new Error("NO_UNREAD_COMMENTS");
    }

    const groups = sortViewerGroups(
      groupByViewer(eligible, state.viewers)
    );
    const commentIds = flattenGroups(groups);
    const batchNumber =
      state.batches.filter((b) => b.status !== "cancelled").length + 1;

    const batch: ReadBatch = {
      id: uuidv4(),
      sessionId,
      number: batchNumber,
      status: "active",
      cutoffTime,
      createdAt: cutoffTime,
      scriptMode: this.settings.scriptMode,
      commentIds,
    };

    for (const id of commentIds) {
      const c = state.comments.find((x) => x.id === id);
      if (c) {
        c.status = "batched";
        c.batchId = batch.id;
      }
    }

    state.batches.push(batch);
    state.updatedAt = cutoffTime;
    this.persist(sessionId);
    this.logEvent(sessionId, "batch.created", { batch });
    return batch;
  }

  getScriptForBatch(sessionId: string, batchId: string): string {
    const state = this.requireState(sessionId);
    const batch = state.batches.find((b) => b.id === batchId);
    if (!batch) return "";
    const batchComments = state.comments.filter((c) =>
      batch.commentIds.includes(c.id)
    );
    const groups = sortViewerGroups(
      groupByViewer(batchComments, state.viewers)
    );
    return buildFrozenScript(groups, batch.scriptMode);
  }

  markBatchRead(sessionId: string, batchId: string): void {
    const state = this.requireState(sessionId);
    const batch = state.batches.find((b) => b.id === batchId);
    if (!batch || batch.status !== "active") {
      throw new Error("BATCH_NOT_ACTIVE");
    }

    setUndoSnapshot(createUndoSnapshot(batch, state.comments));
    const result = applyMarkRead(batch, state.comments);
    const idx = state.batches.findIndex((b) => b.id === batchId);
    state.batches[idx] = result.batch;
    state.comments = result.comments;
    state.updatedAt = new Date().toISOString();
    this.persist(sessionId);
    this.logEvent(sessionId, "batch.completed", { batchId });
  }

  undoMarkRead(sessionId: string, batchId: string): boolean {
    const snapshot = getUndoSnapshot(batchId);
    if (!snapshot) return false;

    const state = this.requireState(sessionId);
    const batch = state.batches.find((b) => b.id === batchId);
    if (!batch) return false;

    const result = applyUndo(batch, state.comments, snapshot);
    const idx = state.batches.findIndex((b) => b.id === batchId);
    state.batches[idx] = result.batch;
    state.comments = result.comments;
    state.updatedAt = new Date().toISOString();
    this.persist(sessionId);
    this.logEvent(sessionId, "batch.undo", { batchId });
    return true;
  }

  cancelBatch(sessionId: string, batchId: string): void {
    const state = this.requireState(sessionId);
    const batch = state.batches.find((b) => b.id === batchId);
    if (!batch || batch.status !== "active") return;

    for (const id of batch.commentIds) {
      const c = state.comments.find((x) => x.id === id);
      if (c && c.status === "batched") {
        c.status = "unread";
        c.batchId = undefined;
      }
    }
    batch.status = "cancelled";
    clearUndoSnapshot();
    state.updatedAt = new Date().toISOString();
    this.persist(sessionId);
  }

  setConnectorState(
    sessionId: string,
    connectorState: SessionState["connectorState"],
    message?: string
  ): void {
    const state = this.requireState(sessionId);
    state.connectorState = connectorState;
    state.connectorMessage = message;
    state.updatedAt = new Date().toISOString();
    this.persist(sessionId);
    this.logEvent(sessionId, "source.status", { connectorState, message });
  }

  exportSessionJson(sessionId: string): string {
    const state = this.requireState(sessionId);
    return JSON.stringify(state, null, 2);
  }

  exportSessionCsv(sessionId: string): string {
    const state = this.requireState(sessionId);
    const viewerMap = new Map(state.viewers.map((v) => [v.id, v]));
    const lines = ["timestamp,username,comment,status,starred"];
    for (const c of state.comments) {
      const v = viewerMap.get(c.viewerId);
      lines.push(
        [
          c.createdAt,
          v?.uniqueId ?? "",
          `"${c.text.replace(/"/g, '""')}"`,
          c.status,
          c.starred,
        ].join(",")
      );
    }
    return lines.join("\n");
  }

  exportBatchesMarkdown(sessionId: string): string {
    const state = this.requireState(sessionId);
    const parts: string[] = [`# ${state.session.title ?? "Session"}`, ""];
    for (const batch of state.batches.filter((b) => b.status === "completed")) {
      parts.push(`## Catch-Up #${batch.number}`);
      parts.push(`Frozen at ${batch.cutoffTime}`);
      parts.push("");
      parts.push(this.getScriptForBatch(sessionId, batch.id));
      parts.push("");
    }
    return parts.join("\n");
  }

  private requireState(sessionId: string): SessionState {
    const state = this.states.get(sessionId);
    if (!state) throw new Error(`Session not found: ${sessionId}`);
    return state;
  }

  private sessionDir(sessionId: string): string {
    return path.join(this.baseDir, "sessions", sessionId);
  }

  private persist(sessionId: string): void {
    const state = this.states.get(sessionId);
    if (!state) return;
    writeSnapshotAtomic(this.sessionDir(sessionId), state);
    const sessionFile = path.join(this.sessionDir(sessionId), "session.json");
    fs.writeFileSync(
      sessionFile,
      JSON.stringify(state.session, null, 2),
      "utf8"
    );
  }

  private logEvent(
    sessionId: string,
    eventType: string,
    payload: unknown
  ): void {
    appendEvent(this.sessionDir(sessionId), {
      id: uuidv4(),
      sessionId,
      source: "app",
      eventType,
      payload,
      receivedAt: new Date().toISOString(),
    });
  }

  private loadSettings(): AppSettings {
    const file = path.join(this.baseDir, "settings.json");
    if (!fs.existsSync(file)) return { ...DEFAULT_SETTINGS };
    try {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(fs.readFileSync(file, "utf8")) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  private saveSettings(): void {
    fs.mkdirSync(this.baseDir, { recursive: true });
    fs.writeFileSync(
      path.join(this.baseDir, "settings.json"),
      JSON.stringify(this.settings, null, 2),
      "utf8"
    );
  }

  private loadAllSessions(): void {
    const sessionsDir = path.join(this.baseDir, "sessions");
    if (!fs.existsSync(sessionsDir)) {
      fs.mkdirSync(sessionsDir, { recursive: true });
      return;
    }
    for (const entry of fs.readdirSync(sessionsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const dir = path.join(sessionsDir, entry.name);
      let state = readSnapshot(dir);
      if (!state) {
        state = this.rebuildFromEvents(dir, entry.name);
      }
      if (state) {
        this.states.set(entry.name, state);
      }
    }
  }

  private rebuildFromEvents(
    dir: string,
    sessionId: string
  ): SessionState | null {
    const events = readEvents(dir);
    if (events.length === 0) return null;
    const created = events.find((e) => e.eventType === "session.created");
    if (!created?.payload) return null;
    const session = (created.payload as { session: Session }).session;
    const state: SessionState = {
      session,
      viewers: [],
      comments: [],
      batches: [],
      importErrors: [],
      connectorState: "idle",
      updatedAt: new Date().toISOString(),
    };
    for (const event of events) {
      if (event.eventType === "comment.ingested") {
        const { comment } = event.payload as { comment: Comment };
        state.comments.push(comment);
        const viewerId = comment.viewerId;
        if (!state.viewers.some((v) => v.id === viewerId)) {
          state.viewers.push({
            id: viewerId,
            sessionId,
            uniqueId: "unknown",
            starred: false,
            muted: false,
            createdAt: comment.createdAt,
            updatedAt: comment.createdAt,
          });
        }
      }
    }
    writeSnapshotAtomic(dir, state);
    return state;
  }
}
