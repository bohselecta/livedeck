"use client";

import type { SessionState } from "@/lib/types";

export function SourceBar({ state }: { state: SessionState }) {
  const unread = state.comments.filter((c) => c.status === "unread").length;
  const active = state.batches.find((b) => b.status === "active");

  return (
    <header className="flex items-center justify-between gap-4 px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] text-sm">
      <div className="flex gap-4 items-center">
        <span>
          Source:{" "}
          <strong className="text-[var(--text-primary)]">
            {state.session.sourceMode}
          </strong>
        </span>
        <span
          className={
            state.connectorState === "failed"
              ? "text-[var(--warning)]"
              : "text-[var(--text-secondary)]"
          }
        >
          {state.connectorState}
          {state.connectorMessage ? ` — ${state.connectorMessage}` : ""}
        </span>
      </div>
      <div className="flex gap-4">
        <span>{unread} unread</span>
        {active && (
          <span className="text-[var(--accent)]">
            Batch #{active.number} active
          </span>
        )}
      </div>
    </header>
  );
}
