"use client";

import { useState } from "react";
import type { ImportError } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { lcd } from "@/lib/client/api";

export function ImportErrorsPanel({
  errors,
  sessionId,
}: {
  errors: ImportError[];
  sessionId: string;
}) {
  const pending = errors.filter((e) => !e.resolved);
  const [edits, setEdits] = useState<Record<string, string>>({});

  if (pending.length === 0) return null;

  return (
    <details className="panel mx-4 mb-4 open:pb-2">
      <summary className="px-4 py-3 cursor-pointer font-semibold text-[var(--warning)]">
        Import Errors ({pending.length})
      </summary>
      <ul className="px-4 space-y-3">
        {pending.map((err) => (
          <li key={err.id} className="text-sm border-l-2 border-[var(--warning)] pl-3">
            <p className="font-mono text-xs text-[var(--text-muted)]">{err.rawLine}</p>
            <p className="text-[var(--danger)]">{err.reason}</p>
            <input
              className="w-full mt-2 p-2 rounded bg-[var(--bg-app)] border border-[var(--border-subtle)]"
              placeholder="Fix line and re-import"
              value={edits[err.id] ?? err.rawLine}
              onChange={(e) =>
                setEdits((prev) => ({ ...prev, [err.id]: e.target.value }))
              }
            />
            <Button
              variant="secondary"
              className="mt-2"
              onClick={() =>
                void lcd().import.resolve(
                  sessionId,
                  err.id,
                  edits[err.id] ?? err.rawLine
                )
              }
            >
              Re-import
            </Button>
          </li>
        ))}
      </ul>
    </details>
  );
}
