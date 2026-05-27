import { contextBridge, ipcRenderer } from "electron";
import type { SessionState, AppSettings, ReadBatch, ManualIngestResult } from "../lib/types";

const api = {
  app: {
    getVersion: (): Promise<string> => ipcRenderer.invoke("app:getVersion"),
    getPaths: (): Promise<{ userData: string; dataRoot: string }> =>
      ipcRenderer.invoke("app:getPaths"),
    openDataFolder: (): Promise<void> => ipcRenderer.invoke("app:openDataFolder"),
    exportDiagnostics: (options?: {
      includeSessionData?: boolean;
      sessionId?: string;
    }): Promise<{ path: string }> =>
      ipcRenderer.invoke("app:exportDiagnostics", options ?? {}),
  },
  settings: {
    get: (): Promise<AppSettings> => ipcRenderer.invoke("settings:get"),
    update: (partial: Partial<AppSettings>): Promise<AppSettings> =>
      ipcRenderer.invoke("settings:update", partial),
  },
  sessions: {
    list: () => ipcRenderer.invoke("sessions:list"),
    create: (input: {
      sourceMode: "demo" | "manual" | "import" | "tiktok_experimental";
      title?: string;
    }): Promise<SessionState> => ipcRenderer.invoke("sessions:create", input),
    load: (sessionId: string): Promise<SessionState | null> =>
      ipcRenderer.invoke("sessions:load", { sessionId }),
    delete: (sessionId: string): Promise<{ ok: boolean }> =>
      ipcRenderer.invoke("sessions:delete", { sessionId }),
    export: (
      sessionId: string,
      format: "json" | "csv" | "markdown"
    ): Promise<{ path: string }> =>
      ipcRenderer.invoke("sessions:export", { sessionId, format }),
    onUpdated: (handler: (state: SessionState) => void): (() => void) => {
      const listener = (_: unknown, state: SessionState) => handler(state);
      ipcRenderer.on("session:updated", listener);
      return () => {
        ipcRenderer.removeListener("session:updated", listener);
      };
    },
  },
  comments: {
    ingestManual: (
      sessionId: string,
      text: string
    ): Promise<ManualIngestResult> =>
      ipcRenderer.invoke("comments:ingestManual", { sessionId, text }),
    ingestCsv: (sessionId: string, text: string): Promise<ManualIngestResult> =>
      ipcRenderer.invoke("comments:ingestCsv", { sessionId, text }),
    star: (sessionId: string, commentId: string, starred: boolean) =>
      ipcRenderer.invoke("comments:star", { sessionId, commentId, starred }),
    skip: (sessionId: string, commentId: string) =>
      ipcRenderer.invoke("comments:skip", { sessionId, commentId }),
  },
  viewers: {
    star: (sessionId: string, viewerId: string, starred: boolean) =>
      ipcRenderer.invoke("viewers:star", { sessionId, viewerId, starred }),
  },
  batches: {
    startCatchUp: (sessionId: string): Promise<ReadBatch> =>
      ipcRenderer.invoke("batches:startCatchUp", { sessionId }),
    getScript: (sessionId: string, batchId: string): Promise<string> =>
      ipcRenderer.invoke("batches:getScript", { sessionId, batchId }),
    markRead: (sessionId: string, batchId: string) =>
      ipcRenderer.invoke("batches:markRead", { sessionId, batchId }),
    undo: (sessionId: string, batchId: string): Promise<{ ok: boolean }> =>
      ipcRenderer.invoke("batches:undo", { sessionId, batchId }),
    cancel: (sessionId: string, batchId: string) =>
      ipcRenderer.invoke("batches:cancel", { sessionId, batchId }),
  },
  sources: {
    tiktokStart: (sessionId: string, input: string) =>
      ipcRenderer.invoke("sources:tiktokStart", { sessionId, input }),
    stop: (sessionId: string) =>
      ipcRenderer.invoke("sources:stop", { sessionId }),
  },
  import: {
    resolve: (sessionId: string, errorId: string, text: string) =>
      ipcRenderer.invoke("import:resolve", { sessionId, errorId, text }),
  },
  demo: {
    replay: (sessionId: string) =>
      ipcRenderer.invoke("demo:replay", { sessionId }),
  },
  isElectron: true as const,
};

contextBridge.exposeInMainWorld("liveCommentDesk", api);

export type LiveCommentDeskAPI = typeof api;
