"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { lcd } from "@/lib/client/api";

export function ManualPaste({ sessionId }: { sessionId: string }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState<string | null>(null);

  async function submit() {
    const res = await lcd().comments.ingestManual(sessionId, text);
    setResult(`Ingested ${res.ingested}, ${res.failed.length} failed`);
    if (res.ingested > 0) setText("");
  }

  return (
    <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-panel)]">
      <label className="block text-sm font-medium mb-2" htmlFor="manual-paste">
        Paste comments (Manual Mode)
      </label>
      <textarea
        id="manual-paste"
        className="w-full min-h-[100px] p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)] text-base"
        placeholder="@maya: what camera is that?"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="flex gap-2 mt-2">
        <Button onClick={() => void submit()}>Add Comments</Button>
        {result && (
          <span className="self-center text-sm text-[var(--text-secondary)]">
            {result}
          </span>
        )}
      </div>
    </div>
  );
}
