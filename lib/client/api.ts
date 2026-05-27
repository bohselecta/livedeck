import type { LiveCommentDeskAPI } from "@/electron/preload";
import { browserStore } from "@/lib/client/browser-store";
import type { SessionState, AppSettings, ReadBatch, ManualIngestResult } from "@/lib/types";

const listeners = new Set<(s: SessionState) => void>();

function notify(sessionId: string): void {
  const state = browserStore.loadSession(sessionId);
  if (state) listeners.forEach((h) => h(state));
}

function getApi(): LiveCommentDeskAPI | null {
  if (typeof window !== "undefined" && window.liveCommentDesk) {
    return window.liveCommentDesk;
  }
  return null;
}

/** Browser dev fallback when Electron is not present */
function browserFallback(): LiveCommentDeskAPI {
  return {
    isElectron: true as const,
    app: {
      getVersion: async () => "4.0.0-dev",
      getPaths: async () => ({
        userData: "browser-dev",
        dataRoot: "browser-dev/live-comment-desk",
      }),
      openDataFolder: async () => {},
      exportDiagnostics: async () => ({ path: "browser-dev/diagnostics.json" }),
    },
    settings: {
      get: async () => browserStore.getSettings(),
      update: async (p) => browserStore.updateSettings(p),
    },
    sessions: {
      list: async () => browserStore.listSessions(),
      create: async (input) => {
        const state = browserStore.createSession(
          input.sourceMode,
          input.title
        );
        if (input.sourceMode === "demo") {
          void playDemoInBrowser(state.session.id);
        }
        notify(state.session.id);
        return state;
      },
      load: async (sessionId) => browserStore.loadSession(sessionId),
      delete: async () => {
        return { ok: true };
      },
      export: async () => ({ path: "browser-dev/export.json" }),
      onUpdated: (handler) => {
        listeners.add(handler);
        return () => {
          listeners.delete(handler);
        };
      },
    },
    comments: {
      ingestManual: async (sessionId, text) => {
        const r = browserStore.ingestManual(sessionId, text);
        notify(sessionId);
        return r;
      },
      ingestCsv: async (sessionId, text) => {
        const r = browserStore.ingestManual(sessionId, text);
        notify(sessionId);
        return r;
      },
      star: async (sessionId, commentId, starred) => {
        const s = browserStore.loadSession(sessionId);
        const c = s?.comments.find((x) => x.id === commentId);
        if (c) c.starred = starred;
        notify(sessionId);
      },
      skip: async (sessionId, commentId) => {
        const s = browserStore.loadSession(sessionId);
        const c = s?.comments.find((x) => x.id === commentId);
        if (c && c.status === "unread") c.status = "skipped";
        notify(sessionId);
      },
    },
    viewers: {
      star: async (sessionId, viewerId, starred) => {
        const s = browserStore.loadSession(sessionId);
        const v = s?.viewers.find((x) => x.id === viewerId);
        if (v) v.starred = starred;
        notify(sessionId);
      },
    },
    batches: {
      startCatchUp: async (sessionId) => {
        const b = browserStore.startCatchUp(sessionId);
        notify(sessionId);
        return b;
      },
      getScript: async (sessionId, batchId) =>
        browserStore.getScript(sessionId, batchId),
      markRead: async (sessionId, batchId) => {
        browserStore.markBatchRead(sessionId, batchId);
        notify(sessionId);
      },
      undo: async (sessionId, batchId) => {
        const ok = browserStore.undoMarkRead(sessionId, batchId);
        notify(sessionId);
        return { ok };
      },
      cancel: async () => {},
    },
    sources: {
      tiktokStart: async (sessionId) => {
        const s = browserStore.loadSession(sessionId);
        if (s) {
          s.connectorState = "failed";
          s.connectorMessage =
            "TikTok capture is unavailable. Manual Mode is still active.";
          notify(sessionId);
        }
        return {
          state: "failed" as const,
          message:
            "TikTok capture is unavailable. Manual Mode is still active.",
        };
      },
      stop: async () => {},
    },
    import: { resolve: async (sessionId, _e, text) => {
      browserStore.ingestManual(sessionId, text);
      notify(sessionId);
    }},
    demo: { replay: async (sessionId) => {
      await playDemoInBrowser(sessionId);
      return { ok: true };
    }},
  };
}

async function playDemoInBrowser(sessionId: string): Promise<void> {
  const seedLines = [
    "@maya: what camera are you using?",
    "drew: corgi cam please",
    "maya: sorry if you answered already",
    "alex: audio sounds better now",
    "juno: this setup looks clean",
    "drew: second corgi cam when?",
    "river: what app is this",
  ];
  for (const line of seedLines) {
    browserStore.ingestManual(sessionId, line);
    notify(sessionId);
    await new Promise((r) => setTimeout(r, 300));
  }
}

export function lcd(): LiveCommentDeskAPI {
  return getApi() ?? browserFallback();
}

export type { SessionState, AppSettings, ReadBatch, ManualIngestResult };
