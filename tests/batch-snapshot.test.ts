import { describe, it, expect, beforeEach } from "vitest";
import os from "os";
import path from "path";
import { DataStore } from "@/lib/store/data-store";
import { getActiveBatch } from "@/lib/batch/snapshot";

describe("batch snapshot", () => {
  let store: DataStore;
  let sessionId: string;

  beforeEach(() => {
    store = new DataStore(
      path.join(os.tmpdir(), `lcd-test-${Date.now()}-${Math.random()}`)
    );
    const state = store.createSession("manual");
    sessionId = state.session.id;
    store.ingestManual(
      sessionId,
      "maya: first\nmaya: second\ndrew: third"
    );
  });

  it("freezes unread at cutoff", () => {
    const batch = store.startCatchUp(sessionId);
    store.ingestManual(sessionId, "maya: after cutoff");
    const state = store.loadSession(sessionId)!;
    expect(batch.commentIds.length).toBe(3);
    expect(
      state.comments.filter((c) => c.status === "unread").length
    ).toBe(1);
  });

  it("marks batch read without affecting waiting unread", () => {
    const batch = store.startCatchUp(sessionId);
    store.ingestManual(sessionId, "alex: waiting");
    store.markBatchRead(sessionId, batch.id);
    const state = store.loadSession(sessionId)!;
    expect(getActiveBatch(state.batches)).toBeUndefined();
    expect(
      state.comments.filter((c) => c.status === "read").length
    ).toBe(3);
    expect(
      state.comments.filter((c) => c.status === "unread").length
    ).toBe(1);
  });

  it("undo restores active batch", () => {
    const batch = store.startCatchUp(sessionId);
    store.markBatchRead(sessionId, batch.id);
    const undone = store.undoMarkRead(sessionId, batch.id);
    expect(undone).toBe(true);
    const state = store.loadSession(sessionId)!;
    expect(getActiveBatch(state.batches)?.status).toBe("active");
    expect(
      state.comments.filter((c) => c.status === "batched").length
    ).toBe(3);
  });

  it("starred viewer sorts first", () => {
    store.ingestManual(sessionId, "zzz: late");
    const state = store.loadSession(sessionId)!;
    const drew = state.viewers.find((v) => v.uniqueId === "drew")!;
    store.starViewer(sessionId, drew.id, true);
    const batch = store.startCatchUp(sessionId);
    const script = store.getScriptForBatch(sessionId, batch.id);
    expect(script.indexOf("@drew")).toBeLessThan(script.indexOf("@maya"));
  });
});
