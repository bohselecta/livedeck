"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getActiveBatch, countWaitingUnread } from "@/lib/batch/snapshot";
import type { SessionState } from "@/lib/types";
import { lcd } from "@/lib/client/api";
import { Button } from "@/components/ui/button";

export function ScriptPanel({
  state,
  sessionId,
}: {
  state: SessionState;
  sessionId: string;
}) {
  const router = useRouter();
  const active = getActiveBatch(state.batches);
  const [script, setScript] = useState("");
  const [undoVisible, setUndoVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const waiting = countWaitingUnread(state.comments, active);

  useEffect(() => {
    if (!active) {
      setScript("");
      return;
    }
    void lcd()
      .batches.getScript(sessionId, active.id)
      .then(setScript);
  }, [active, sessionId, state]);

  async function startCatchUp() {
    setError(null);
    try {
      await lcd().batches.startCatchUp(sessionId);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Could not start batch";
      if (msg.includes("ACTIVE_BATCH")) {
        setError("Finish or cancel the active batch first.");
      } else if (msg.includes("NO_UNREAD")) {
        setError("No unread comments to catch up on.");
      } else {
        setError(msg);
      }
    }
  }

  async function markRead() {
    if (!active) return;
    await lcd().batches.markRead(sessionId, active.id);
    setUndoVisible(true);
    setTimeout(() => setUndoVisible(false), 10_000);
  }

  async function undo() {
    if (!active) return;
    await lcd().batches.undo(sessionId, active.id);
    setUndoVisible(false);
  }

  async function copyScript() {
    if (script) await navigator.clipboard.writeText(script);
  }

  const batchComments = active
    ? state.comments.filter((c) => active.commentIds.includes(c.id))
    : [];
  const viewerCount = new Set(batchComments.map((c) => c.viewerId)).size;

  return (
    <section className="panel flex flex-col h-full overflow-hidden">
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] space-y-1">
        {active ? (
          <>
            <h2 className="font-semibold text-lg">
              CHAT CATCH-UP #{active.number}
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              FROZEN AT{" "}
              {new Date(active.cutoffTime).toLocaleTimeString()}
            </p>
            <p className="text-sm">
              {batchComments.length} comments · {viewerCount} viewers
            </p>
            {waiting > 0 && (
              <p className="text-sm text-[var(--warning)]">
                Newer comments are waiting for Batch #{active.number + 1} ({waiting})
              </p>
            )}
          </>
        ) : (
          <h2 className="font-semibold text-lg">Catch-Up Script</h2>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {active ? (
          <pre className="script-text whitespace-pre-wrap font-sans text-[var(--text-primary)]">
            {script}
          </pre>
        ) : (
          <p className="text-[var(--text-muted)]">
            Click Start Catch-Up to freeze unread comments into a script.
          </p>
        )}
      </div>

      {error && (
        <p className="px-4 text-[var(--danger)] text-sm" role="alert">
          {error}
        </p>
      )}

      <div className="p-4 border-t border-[var(--border-subtle)] flex flex-wrap gap-2">
        {!active && (
          <Button onClick={() => void startCatchUp()}>
            Start Catch-Up (B)
          </Button>
        )}
        {active && (
          <>
            <Button onClick={() => void markRead()}>Mark Batch Read</Button>
            {undoVisible && (
              <Button variant="secondary" onClick={() => void undo()}>
                Undo
              </Button>
            )}
            <Button variant="secondary" onClick={() => void copyScript()}>
              Copy Script
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                router.push(`/reader?session=${sessionId}&batch=${active.id}`)
              }
            >
              Reader Mode
            </Button>
          </>
        )}
      </div>
    </section>
  );
}
