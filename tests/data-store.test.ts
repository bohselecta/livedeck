import { describe, it, expect, beforeEach } from "vitest";
import fs from "fs";
import path from "path";
import os from "os";
import { DataStore } from "@/lib/store/data-store";

describe("data store", () => {
  let dir: string;
  let store: DataStore;

  beforeEach(() => {
    dir = path.join(os.tmpdir(), `lcd-store-${Date.now()}`);
    store = new DataStore(dir);
  });

  it("persists session across reload", () => {
    const state = store.createSession("manual", "Test");
    store.ingestManual(state.session.id, "maya: hello");
    const id = state.session.id;
    const store2 = new DataStore(dir);
    const loaded = store2.loadSession(id);
    expect(loaded?.comments.length).toBe(1);
  });

  it("writes atomic snapshot", () => {
    const state = store.createSession("demo");
    const snap = path.join(dir, "sessions", state.session.id, "snapshot.json");
    expect(fs.existsSync(snap)).toBe(true);
    const tmp = path.join(dir, "sessions", state.session.id, "snapshot.json.tmp");
    expect(fs.existsSync(tmp)).toBe(false);
  });

  it("exports csv and json", () => {
    const state = store.createSession("manual");
    store.ingestManual(state.session.id, "maya: hi");
    const json = store.exportSessionJson(state.session.id);
    expect(json).toContain("maya");
    const csv = store.exportSessionCsv(state.session.id);
    expect(csv).toContain("username");
  });
});
