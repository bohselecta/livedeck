"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { groupByViewer, sortViewerGroups, countWaitingUnread, getActiveBatch } from "@/lib/batch/snapshot";
import { lcd } from "@/lib/client/api";
import type { SessionState } from "@/lib/types";
import { Button } from "@/components/ui/button";

function ReaderContent() {
  const params = useSearchParams();
  const router = useRouter();
  const sessionId = params.get("session");
  const batchId = params.get("batch");
  const [state, setState] = useState<SessionState | null>(null);
  const [blockIndex, setBlockIndex] = useState(0);

  useEffect(() => {
    if (!sessionId) return;
    void lcd().sessions.load(sessionId).then(setState);
    const unsub = lcd().sessions.onUpdated((s) => {
      if (s.session.id === sessionId) setState(s);
    });
    return unsub;
  }, [sessionId]);

  if (!state || !sessionId) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        Loading reader…
      </main>
    );
  }

  const batch =
    state.batches.find((b) => b.id === batchId) ??
    getActiveBatch(state.batches);

  if (!batch) {
    return (
      <main className="min-h-screen flex items-center justify-center p-8">
        <p>No active batch. Start Catch-Up from the desk.</p>
        <Button className="ml-4" onClick={() => router.push(`/desk?session=${sessionId}`)}>
          Back to Desk
        </Button>
      </main>
    );
  }

  const batchComments = state.comments.filter((c) =>
    batch.commentIds.includes(c.id)
  );
  const groups = sortViewerGroups(
    groupByViewer(batchComments, state.viewers)
  );
  const current = groups[blockIndex];
  const next = groups[blockIndex + 1];
  const waiting = countWaitingUnread(state.comments, batch);

  return (
    <main className="min-h-screen flex flex-col bg-[var(--bg-app)] p-6">
      <header className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold">
            Catch-Up #{batch.number}
          </h1>
          <p className="text-[var(--text-secondary)]">
            Frozen {new Date(batch.cutoffTime).toLocaleString()}
          </p>
          <p className="mt-1">
            Viewer {blockIndex + 1} of {groups.length}
          </p>
        </div>
        <Button variant="secondary" onClick={() => router.push(`/desk?session=${sessionId}`)}>
          Esc — Desk
        </Button>
      </header>

      {current && (
        <article className="flex-1 flex flex-col justify-center">
          <h2 className="text-[28px] font-bold mb-4">@{current.viewer.uniqueId}</h2>
          <ul className="space-y-4">
            {current.comments.map((c) => (
              <li key={c.id} className="reader-text">
                &ldquo;{c.text}&rdquo;
              </li>
            ))}
          </ul>
        </article>
      )}

      <footer className="mt-8 border-t border-[var(--border-subtle)] pt-4">
        {next && (
          <p className="text-lg text-[var(--text-secondary)]">
            Next: @{next.viewer.uniqueId} ({next.comments.length} comments)
          </p>
        )}
        {waiting > 0 && (
          <p className="text-[var(--warning)] mt-2">
            Newer comments waiting: {waiting}
          </p>
        )}
        <div className="flex gap-3 mt-4">
          <Button
            variant="secondary"
            disabled={blockIndex === 0}
            onClick={() => setBlockIndex((i) => Math.max(0, i - 1))}
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            disabled={blockIndex >= groups.length - 1}
            onClick={() => setBlockIndex((i) => Math.min(groups.length - 1, i + 1))}
          >
            Next viewer
          </Button>
          <Button onClick={() => void lcd().batches.markRead(sessionId, batch.id)}>
            Mark Batch Read
          </Button>
        </div>
        <p className="text-sm text-[var(--text-muted)] mt-4">
          Shortcuts: Esc close · Space mark read (when not typing)
        </p>
      </footer>
    </main>
  );
}

export default function ReaderPage() {
  return (
    <Suspense fallback={<main className="min-h-screen p-8">Loading…</main>}>
      <ReaderContent />
    </Suspense>
  );
}
