import { v4 as uuidv4 } from "uuid";
import {
  applyMarkRead,
  applyUndo,
  createUndoSnapshot,
  getUndoSnapshot,
  setUndoSnapshot,
} from "@/lib/batch/mark-read";
import {
  flattenGroups,
  groupByViewer,
  selectUnreadForBatch,
  sortViewerGroups,
  buildFrozenScript,
  getActiveBatch,
} from "@/lib/batch/snapshot";
import { parseManualText } from "@/lib/parser/manual";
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

const states = new Map<string, SessionState>();
let settings: AppSettings = { ...DEFAULT_SETTINGS };

function persist(state: SessionState): void {
  states.set(state.session.id, {
    ...state,
    viewers: [...state.viewers],
    comments: [...state.comments],
    batches: [...state.batches],
    importErrors: [...state.importErrors],
  });
}

export const browserStore = {
  getSettings: () => ({ ...settings }),
  updateSettings: (p: Partial<AppSettings>) => {
    settings = { ...settings, ...p };
    return settings;
  },
  listSessions: () =>
    Array.from(states.values())
      .map((s) => s.session)
      .sort(
        (a, b) =>
          new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      ),
  loadSession: (id: string) => states.get(id) ?? null,
  createSession: (sourceMode: SourceMode, title?: string): SessionState => {
    const now = new Date().toISOString();
    const session: Session = {
      id: uuidv4(),
      title: title ?? `Session ${new Date().toLocaleString()}`,
      sourceMode,
      status: "idle",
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
    persist(state);
    return state;
  },
  ingestComment: (sessionId: string, incoming: IncomingComment): Comment => {
    const state = states.get(sessionId)!;
    const now = new Date(incoming.timestamp).toISOString();
    const uniqueId = incoming.uniqueId.toLowerCase().replace(/^@/, "");
    let viewer = state.viewers.find((v) => v.uniqueId === uniqueId);
    if (!viewer) {
      viewer = {
        id: uuidv4(),
        sessionId,
        uniqueId,
        starred: false,
        muted: false,
        createdAt: now,
        updatedAt: now,
      };
      state.viewers.push(viewer);
    }
    const comment: Comment = {
      id: uuidv4(),
      sessionId,
      viewerId: viewer.id,
      source: incoming.source,
      text: incoming.text,
      createdAt: now,
      receivedAt: new Date().toISOString(),
      status: "unread",
      starred: false,
    };
    state.comments.push(comment);
    persist(state);
    return comment;
  },
  ingestManual: (sessionId: string, text: string): ManualIngestResult => {
    const { parsed, failed } = parseManualText(text);
    const state = states.get(sessionId)!;
    const errors = failed.map((f) => ({
      id: uuidv4(),
      sessionId,
      rawLine: f.rawLine,
      reason: f.reason,
      createdAt: new Date().toISOString(),
    }));
    state.importErrors.push(...errors);
    for (const p of parsed) {
      browserStore.ingestComment(sessionId, {
        platform: "manual",
        source: "manual",
        uniqueId: p.uniqueId,
        text: p.text,
        timestamp: Date.now(),
      });
    }
    persist(state);
    return { ingested: parsed.length, failed: errors };
  },
  startCatchUp: (sessionId: string): ReadBatch => {
    const state = states.get(sessionId)!;
    if (getActiveBatch(state.batches)) throw new Error("ACTIVE_BATCH_EXISTS");
    const cutoffTime = new Date().toISOString();
    const eligible = selectUnreadForBatch(state.comments, cutoffTime);
    if (!eligible.length) throw new Error("NO_UNREAD_COMMENTS");
    const groups = sortViewerGroups(groupByViewer(eligible, state.viewers));
    const commentIds = flattenGroups(groups);
    const batch: ReadBatch = {
      id: uuidv4(),
      sessionId,
      number: state.batches.length + 1,
      status: "active",
      cutoffTime,
      createdAt: cutoffTime,
      scriptMode: settings.scriptMode,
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
    persist(state);
    return batch;
  },
  getScript: (sessionId: string, batchId: string): string => {
    const state = states.get(sessionId)!;
    const batch = state.batches.find((b) => b.id === batchId)!;
    const comments = state.comments.filter((c) =>
      batch.commentIds.includes(c.id)
    );
    return buildFrozenScript(
      sortViewerGroups(groupByViewer(comments, state.viewers)),
      batch.scriptMode
    );
  },
  markBatchRead: (sessionId: string, batchId: string): void => {
    const state = states.get(sessionId)!;
    const batch = state.batches.find((b) => b.id === batchId)!;
    setUndoSnapshot(createUndoSnapshot(batch, state.comments));
    const result = applyMarkRead(batch, state.comments);
    const idx = state.batches.findIndex((b) => b.id === batchId);
    state.batches[idx] = result.batch;
    state.comments = result.comments;
    persist(state);
  },
  undoMarkRead: (sessionId: string, batchId: string): boolean => {
    const snap = getUndoSnapshot(batchId);
    if (!snap) return false;
    const state = states.get(sessionId)!;
    const batch = state.batches.find((b) => b.id === batchId)!;
    const result = applyUndo(batch, state.comments, snap);
    const idx = state.batches.findIndex((b) => b.id === batchId);
    state.batches[idx] = result.batch;
    state.comments = result.comments;
    persist(state);
    return true;
  },
};
