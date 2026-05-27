import type { Comment, ReadBatch } from "@/lib/types";

export type UndoSnapshot = {
  batchId: string;
  batchStatus: ReadBatch["status"];
  commentStates: Array<{ id: string; status: Comment["status"]; batchId?: string }>;
  expiresAt: number;
};

let lastUndo: UndoSnapshot | null = null;

export function createUndoSnapshot(
  batch: ReadBatch,
  comments: Comment[]
): UndoSnapshot {
  const batchComments = comments.filter((c) => batch.commentIds.includes(c.id));
  return {
    batchId: batch.id,
    batchStatus: batch.status,
    commentStates: batchComments.map((c) => ({
      id: c.id,
      status: c.status,
      batchId: c.batchId,
    })),
    expiresAt: Date.now() + 10_000,
  };
}

export function setUndoSnapshot(snapshot: UndoSnapshot): void {
  lastUndo = snapshot;
}

export function getUndoSnapshot(batchId: string): UndoSnapshot | null {
  if (!lastUndo || lastUndo.batchId !== batchId) return null;
  if (Date.now() > lastUndo.expiresAt) {
    lastUndo = null;
    return null;
  }
  return lastUndo;
}

export function clearUndoSnapshot(): void {
  lastUndo = null;
}

export function applyMarkRead(
  batch: ReadBatch,
  comments: Comment[]
): { batch: ReadBatch; comments: Comment[] } {
  const now = new Date().toISOString();
  const updatedBatch: ReadBatch = {
    ...batch,
    status: "completed",
    completedAt: now,
  };
  const batchIdSet = new Set(batch.commentIds);
  const updatedComments = comments.map((c) => {
    if (!batchIdSet.has(c.id)) return c;
    return { ...c, status: "read" as const };
  });
  return { batch: updatedBatch, comments: updatedComments };
}

export function applyUndo(
  batch: ReadBatch,
  comments: Comment[],
  snapshot: UndoSnapshot
): { batch: ReadBatch; comments: Comment[] } {
  const stateMap = new Map(snapshot.commentStates.map((s) => [s.id, s]));
  const updatedComments = comments.map((c) => {
    const prev = stateMap.get(c.id);
    if (!prev) return c;
    return {
      ...c,
      status: prev.status,
      batchId: prev.batchId,
    };
  });
  const updatedBatch: ReadBatch = {
    ...batch,
    status: snapshot.batchStatus,
    completedAt: undefined,
  };
  clearUndoSnapshot();
  return { batch: updatedBatch, comments: updatedComments };
}
