import fs from "fs";
import path from "path";
import type { SessionState } from "@/lib/types";

export function writeSnapshotAtomic(
  dir: string,
  state: SessionState
): void {
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, "snapshot.json");
  const tmp = path.join(dir, "snapshot.json.tmp");
  const data = JSON.stringify(state, null, 2);
  fs.writeFileSync(tmp, data, "utf8");
  fs.renameSync(tmp, target);
}

export function readSnapshot(dir: string): SessionState | null {
  const file = path.join(dir, "snapshot.json");
  if (!fs.existsSync(file)) return null;
  try {
    const raw = fs.readFileSync(file, "utf8");
    return JSON.parse(raw) as SessionState;
  } catch {
    return null;
  }
}

export function appendEvent(
  dir: string,
  event: Record<string, unknown>
): void {
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, "events.jsonl");
  fs.appendFileSync(file, JSON.stringify(event) + "\n", "utf8");
}

export function readEvents(dir: string): Record<string, unknown>[] {
  const file = path.join(dir, "events.jsonl");
  if (!fs.existsSync(file)) return [];
  const raw = fs.readFileSync(file, "utf8");
  return raw
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      try {
        return JSON.parse(line) as Record<string, unknown>;
      } catch {
        return null;
      }
    })
    .filter((e): e is Record<string, unknown> => e !== null);
}
