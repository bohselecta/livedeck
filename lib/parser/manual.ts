import type { ParsedLine } from "@/lib/types";

const TIMESTAMP_PREFIX = /^\[\d{1,2}:\d{2}(?::\d{2})?\]\s*/;

export function parseManualLine(line: string): ParsedLine {
  const trimmed = line.trim();
  if (!trimmed) {
    return { ok: false, reason: "Empty line" };
  }

  const rest = trimmed.replace(TIMESTAMP_PREFIX, "").trim();
  if (!rest) {
    return { ok: false, reason: "No content after timestamp" };
  }

  // @user: text
  const atColon = rest.match(/^@?([a-zA-Z0-9_.]+)\s*:\s*(.+)$/);
  if (atColon) {
    return {
      ok: true,
      uniqueId: normalizeUniqueId(atColon[1]),
      text: atColon[2].trim(),
    };
  }

  // user - text
  const dash = rest.match(/^@?([a-zA-Z0-9_.]+)\s+-\s+(.+)$/);
  if (dash) {
    return {
      ok: true,
      uniqueId: normalizeUniqueId(dash[1]),
      text: dash[2].trim(),
    };
  }

  // user<TAB>text
  const tabIdx = rest.indexOf("\t");
  if (tabIdx > 0) {
    const user = rest.slice(0, tabIdx).replace(/^@/, "");
    const text = rest.slice(tabIdx + 1).trim();
    if (user && text) {
      return { ok: true, uniqueId: normalizeUniqueId(user), text };
    }
  }

  // user: text (without @)
  const colon = rest.match(/^@?([a-zA-Z0-9_.]+)\s*:\s*(.+)$/);
  if (colon) {
    return {
      ok: true,
      uniqueId: normalizeUniqueId(colon[1]),
      text: colon[2].trim(),
    };
  }

  return { ok: false, reason: "Could not parse line format" };
}

export function parseManualText(text: string): {
  parsed: Array<{ uniqueId: string; text: string; rawLine: string }>;
  failed: Array<{ rawLine: string; reason: string }>;
} {
  const lines = text.split(/\r?\n/);
  const parsed: Array<{ uniqueId: string; text: string; rawLine: string }> =
    [];
  const failed: Array<{ rawLine: string; reason: string }> = [];

  for (const rawLine of lines) {
    if (!rawLine.trim()) continue;
    const result = parseManualLine(rawLine);
    if (result.ok) {
      if (!result.text) {
        failed.push({ rawLine, reason: "Empty comment text" });
      } else {
        parsed.push({
          uniqueId: result.uniqueId,
          text: result.text,
          rawLine,
        });
      }
    } else {
      failed.push({ rawLine, reason: result.reason });
    }
  }

  return { parsed, failed };
}

export function normalizeUniqueId(id: string): string {
  return id.replace(/^@/, "").toLowerCase();
}

export function parseCsvRow(
  row: string[],
  headers: string[]
): { uniqueId: string; text: string; timestamp?: string } | null {
  const lower = headers.map((h) => h.toLowerCase().trim());
  const usernameIdx = lower.findIndex(
    (h) => h === "username" || h === "user" || h === "uniqueid"
  );
  const commentIdx = lower.findIndex(
    (h) => h === "comment" || h === "text" || h === "message"
  );
  const tsIdx = lower.findIndex(
    (h) => h === "timestamp" || h === "time" || h === "createdat"
  );

  if (usernameIdx < 0 || commentIdx < 0) return null;

  const username = row[usernameIdx]?.trim();
  const comment = row[commentIdx]?.trim();
  if (!username || !comment) return null;

  return {
    uniqueId: normalizeUniqueId(username),
    text: comment,
    timestamp: tsIdx >= 0 ? row[tsIdx]?.trim() : undefined,
  };
}
