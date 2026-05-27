import fs from "fs";
import path from "path";
import type { IncomingComment } from "@/lib/types";

export function loadDemoComments(seedPath: string): IncomingComment[] {
  const raw = fs.readFileSync(seedPath, "utf8");
  const lines = raw.split(/\r?\n/).filter((l) => l.trim());
  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const tsIdx = headers.indexOf("timestamp");
  const userIdx = headers.indexOf("username");
  const commentIdx = headers.indexOf("comment");

  const results: IncomingComment[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const username = cols[userIdx]?.trim();
    const comment = cols[commentIdx]?.trim();
    if (!username || !comment) continue;
    const ts =
      tsIdx >= 0 && cols[tsIdx]
        ? new Date(cols[tsIdx]).getTime()
        : Date.now() + i * 1000;
    results.push({
      platform: "demo",
      source: "demo",
      uniqueId: username.replace(/^@/, "").toLowerCase(),
      text: comment,
      timestamp: ts,
    });
  }
  return results;
}

function parseCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

export function findDemoSeedPath(): string {
  const candidates = [
    path.join(process.cwd(), "seed", "demo-comments.csv"),
    path.join(__dirname, "..", "..", "seed", "demo-comments.csv"),
    path.join(__dirname, "..", "..", "..", "seed", "demo-comments.csv"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error("Demo seed file not found");
}

export async function playDemoComments(
  comments: IncomingComment[],
  onComment: (c: IncomingComment) => void,
  delayMs = 400
): Promise<void> {
  for (const comment of comments) {
    onComment(comment);
    await new Promise((r) => setTimeout(r, delayMs));
  }
}
