import fs from "fs";
import path from "path";
import type { AppSettings, SessionState } from "@/lib/types";

export type DiagnosticsOptions = {
  includeSessionData?: boolean;
  sessionId?: string;
};

export type DiagnosticsBundle = {
  appVersion: string;
  platform: string;
  arch: string;
  paths: {
    userData: string;
    sessions: string;
    logs: string;
  };
  settings: AppSettings;
  connectorHistory: Array<{
    sessionId: string;
    state: string;
    message?: string;
  }>;
  recentErrors: string[];
  logs: string[];
  sessionSummary?: {
    id: string;
    commentCount: number;
    batchCount: number;
  };
};

export function buildDiagnostics(
  opts: {
    appVersion: string;
    platform: string;
    arch: string;
    baseDir: string;
    settings: AppSettings;
    sessions: SessionState[];
    logDir: string;
    recentErrors?: string[];
  },
  options: DiagnosticsOptions = {}
): DiagnosticsBundle {
  const bundle: DiagnosticsBundle = {
    appVersion: opts.appVersion,
    platform: opts.platform,
    arch: opts.arch,
    paths: {
      userData: opts.baseDir,
      sessions: path.join(opts.baseDir, "sessions"),
      logs: opts.logDir,
    },
    settings: opts.settings,
    connectorHistory: opts.sessions.map((s) => ({
      sessionId: s.session.id,
      state: s.connectorState,
      message: s.connectorMessage,
    })),
    recentErrors: opts.recentErrors ?? [],
    logs: readRecentLogs(opts.logDir),
  };

  if (options.sessionId) {
    const s = opts.sessions.find((x) => x.session.id === options.sessionId);
    if (s) {
      bundle.sessionSummary = {
        id: s.session.id,
        commentCount: s.comments.length,
        batchCount: s.batches.length,
      };
    }
  }

  return bundle;
}

function readRecentLogs(logDir: string, maxLines = 200): string[] {
  if (!fs.existsSync(logDir)) return [];
  const files = fs
    .readdirSync(logDir)
    .filter((f) => f.endsWith(".log"))
    .map((f) => path.join(logDir, f));
  const lines: string[] = [];
  for (const file of files.slice(-3)) {
    try {
      const content = fs.readFileSync(file, "utf8");
      lines.push(...content.split("\n").slice(-maxLines));
    } catch {
      /* ignore */
    }
  }
  return lines.slice(-maxLines);
}

export function writeDiagnosticsExport(
  exportDir: string,
  bundle: DiagnosticsBundle,
  includeSessionData?: string
): string {
  fs.mkdirSync(exportDir, { recursive: true });
  const name = `diagnostics-${Date.now()}.json`;
  const file = path.join(exportDir, name);
  const output: Record<string, unknown> = { ...bundle };
  if (includeSessionData) {
    output.sessionData = JSON.parse(includeSessionData);
  }
  fs.writeFileSync(file, JSON.stringify(output, null, 2), "utf8");
  return file;
}
