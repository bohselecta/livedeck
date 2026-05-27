import { ipcMain, shell, app } from "electron";
import path from "path";
import fs from "fs";
import { DataStore } from "../../lib/store/data-store";
import {
  findDemoSeedPath,
  loadDemoComments,
} from "../../lib/sources/demo";
import { connectTikTokStub, normalizeTikTokHandle } from "../../lib/sources/tiktok-stub";
import { buildDiagnostics, writeDiagnosticsExport } from "../../lib/export/diagnostics";
import {
  batchIdSchema,
  commentActionSchema,
  createSessionSchema,
  diagnosticsSchema,
  exportFormatSchema,
  ingestManualSchema,
  resolveImportSchema,
  sessionIdSchema,
  settingsUpdateSchema,
  tiktokStartSchema,
  viewerStarSchema,
} from "./schemas";

let store: DataStore;
let demoAbort: (() => void) | null = null;

export function initDataStore(baseDir: string): DataStore {
  const dir = path.join(baseDir, "live-comment-desk");
  fs.mkdirSync(dir, { recursive: true });
  store = new DataStore(dir);
  return store;
}

export function getStore(): DataStore {
  return store;
}

export function registerIpcHandlers(
  getMainWindow: () => Electron.BrowserWindow | null
): void {
  const sendState = (sessionId: string) => {
    const win = getMainWindow();
    if (!win) return;
    const state = store.loadSession(sessionId);
    if (state) {
      win.webContents.send("session:updated", state);
    }
  };

  ipcMain.handle("app:getVersion", () => app.getVersion());

  ipcMain.handle("app:getPaths", () => ({
    userData: app.getPath("userData"),
    dataRoot: store.getBaseDir(),
  }));

  ipcMain.handle("app:openDataFolder", async () => {
    await shell.openPath(store.getBaseDir());
  });

  ipcMain.handle("app:exportDiagnostics", async (_e, raw) => {
    const opts = diagnosticsSchema.parse(raw);
    const sessions = store.listSessions().map((s) => store.loadSession(s.id)!);
    const bundle = buildDiagnostics({
      appVersion: app.getVersion(),
      platform: process.platform,
      arch: process.arch,
      baseDir: store.getBaseDir(),
      settings: store.getSettings(),
      sessions,
      logDir: path.join(store.getBaseDir(), "logs"),
    }, opts);
    const exportDir = path.join(store.getBaseDir(), "diagnostics");
    let sessionData: string | undefined;
    if (opts.includeSessionData && opts.sessionId) {
      sessionData = store.exportSessionJson(opts.sessionId);
    }
    const file = writeDiagnosticsExport(exportDir, bundle, sessionData);
    return { path: file };
  });

  ipcMain.handle("settings:get", () => store.getSettings());

  ipcMain.handle("settings:update", (_e, raw) => {
    const partial = settingsUpdateSchema.parse(raw);
    return store.updateSettings(partial);
  });

  ipcMain.handle("sessions:list", () => store.listSessions());

  ipcMain.handle("sessions:create", async (_e, raw) => {
    const input = createSessionSchema.parse(raw);
    const state = store.createSession(input.sourceMode, input.title);
    if (input.sourceMode === "demo") {
      void runDemoSession(state.session.id, sendState);
    }
    return state;
  });

  ipcMain.handle("sessions:load", (_e, raw) => {
    const { sessionId } = sessionIdSchema.parse(raw);
    return store.loadSession(sessionId);
  });

  ipcMain.handle("sessions:delete", (_e, raw) => {
    const { sessionId } = sessionIdSchema.parse(raw);
    store.deleteSession(sessionId);
    return { ok: true };
  });

  ipcMain.handle("sessions:export", (_e, raw) => {
    const { sessionId, format } = exportFormatSchema.parse(raw);
    const exportDir = path.join(store.getBaseDir(), "exports");
    fs.mkdirSync(exportDir, { recursive: true });
    let content: string;
    let ext: string;
    if (format === "json") {
      content = store.exportSessionJson(sessionId);
      ext = "json";
    } else if (format === "csv") {
      content = store.exportSessionCsv(sessionId);
      ext = "csv";
    } else {
      content = store.exportBatchesMarkdown(sessionId);
      ext = "md";
    }
    const file = path.join(exportDir, `session-${sessionId.slice(0, 8)}.${ext}`);
    fs.writeFileSync(file, content, "utf8");
    return { path: file };
  });

  ipcMain.handle("comments:ingestManual", (_e, raw) => {
    const { sessionId, text } = ingestManualSchema.parse(raw);
    const result = store.ingestManual(sessionId, text);
    sendState(sessionId);
    return result;
  });

  ipcMain.handle("comments:ingestCsv", (_e, raw) => {
    const { sessionId, text } = ingestManualSchema.parse(raw);
    const result = store.ingestCsv(sessionId, text);
    sendState(sessionId);
    return result;
  });

  ipcMain.handle("comments:star", (_e, raw) => {
    const { sessionId, commentId, starred } = commentActionSchema.parse(raw);
    store.starComment(sessionId, commentId, starred ?? true);
    sendState(sessionId);
  });

  ipcMain.handle("comments:skip", (_e, raw) => {
    const { sessionId, commentId } = commentActionSchema.parse(raw);
    store.skipComment(sessionId, commentId);
    sendState(sessionId);
  });

  ipcMain.handle("viewers:star", (_e, raw) => {
    const { sessionId, viewerId, starred } = viewerStarSchema.parse(raw);
    store.starViewer(sessionId, viewerId, starred);
    sendState(sessionId);
  });

  ipcMain.handle("import:resolve", (_e, raw) => {
    const { sessionId, errorId, text } = resolveImportSchema.parse(raw);
    store.resolveImportError(sessionId, errorId, text);
    sendState(sessionId);
  });

  ipcMain.handle("batches:startCatchUp", (_e, raw) => {
    const { sessionId } = sessionIdSchema.parse(raw);
    const batch = store.startCatchUp(sessionId);
    sendState(sessionId);
    return batch;
  });

  ipcMain.handle("batches:getScript", (_e, raw) => {
    const { sessionId, batchId } = batchIdSchema.parse(raw);
    return store.getScriptForBatch(sessionId, batchId);
  });

  ipcMain.handle("batches:markRead", (_e, raw) => {
    const { sessionId, batchId } = batchIdSchema.parse(raw);
    store.markBatchRead(sessionId, batchId);
    sendState(sessionId);
  });

  ipcMain.handle("batches:undo", (_e, raw) => {
    const { sessionId, batchId } = batchIdSchema.parse(raw);
    const ok = store.undoMarkRead(sessionId, batchId);
    sendState(sessionId);
    return { ok };
  });

  ipcMain.handle("batches:cancel", (_e, raw) => {
    const { sessionId, batchId } = batchIdSchema.parse(raw);
    store.cancelBatch(sessionId, batchId);
    sendState(sessionId);
  });

  ipcMain.handle("sources:tiktokStart", async (_e, raw) => {
    const { sessionId, input } = tiktokStartSchema.parse(raw);
    const handle = normalizeTikTokHandle(input);
    if (!handle) {
      store.setConnectorState(sessionId, "failed", "Invalid TikTok handle or URL");
      sendState(sessionId);
      return { state: "failed", message: "Invalid TikTok handle or URL" };
    }
    store.setConnectorState(sessionId, "connecting");
    sendState(sessionId);
    const result = await connectTikTokStub(handle);
    store.setConnectorState(sessionId, result.state, result.message);
    sendState(sessionId);
    return result;
  });

  ipcMain.handle("sources:stop", (_e, raw) => {
    const { sessionId } = sessionIdSchema.parse(raw);
    if (demoAbort) {
      demoAbort();
      demoAbort = null;
    }
    store.setConnectorState(sessionId, "disconnected", "Capture stopped");
    sendState(sessionId);
  });

  ipcMain.handle("demo:replay", async (_e, raw) => {
    const { sessionId } = sessionIdSchema.parse(raw);
    void runDemoSession(sessionId, sendState);
    return { ok: true };
  });
}

async function runDemoSession(
  sessionId: string,
  sendState: (id: string) => void
): Promise<void> {
  if (demoAbort) demoAbort();
  let aborted = false;
  demoAbort = () => {
    aborted = true;
  };
  store.setConnectorState(sessionId, "connected", "Demo Mode playing");
  sendState(sessionId);
  const seedPath = findDemoSeedPath();
  const comments = loadDemoComments(seedPath);
  for (const c of comments) {
    if (aborted) break;
    store.ingestComment(sessionId, c);
    sendState(sessionId);
    await new Promise((r) => setTimeout(r, 500));
  }
  store.setConnectorState(sessionId, "idle", "Demo playback complete");
  sendState(sessionId);
  demoAbort = null;
}
