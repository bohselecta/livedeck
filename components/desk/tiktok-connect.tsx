"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { lcd } from "@/lib/client/api";

export function TikTokConnect({ sessionId }: { sessionId: string }) {
  const [input, setInput] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  if (typeof window === "undefined") return null;

  return (
    <div className="p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-panel-raised)]">
      <p className="text-sm text-[var(--text-secondary)] mb-2">
        Experimental TikTok Capture — Manual Mode always works.
      </p>
      <div className="flex gap-2 flex-wrap">
        <input
          className="flex-1 min-w-[200px] p-3 rounded-lg bg-[var(--bg-app)] border border-[var(--border-subtle)]"
          placeholder="@username or TikTok URL"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button
          variant="secondary"
          onClick={async () => {
            const res = await lcd().sources.tiktokStart(sessionId, input);
            setMessage(res.message ?? res.state);
          }}
        >
          Connect
        </Button>
        <Button
          variant="secondary"
          onClick={() => void lcd().sources.stop(sessionId)}
        >
          Stop Capture
        </Button>
      </div>
      {message && (
        <p className="mt-2 text-sm text-[var(--warning)]" role="status">
          {message}
        </p>
      )}
    </div>
  );
}
