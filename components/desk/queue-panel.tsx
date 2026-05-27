"use client";

import { groupByViewer, sortViewerGroups } from "@/lib/batch/snapshot";
import type { SessionState } from "@/lib/types";
import { lcd } from "@/lib/client/api";

export function QueuePanel({
  state,
  sessionId,
}: {
  state: SessionState;
  sessionId: string;
}) {
  const unread = state.comments.filter((c) => c.status === "unread");
  const groups = sortViewerGroups(groupByViewer(unread, state.viewers));

  return (
    <section className="panel flex flex-col h-full overflow-hidden">
      <h2 className="px-4 py-3 font-semibold border-b border-[var(--border-subtle)]">
        Queue — by viewer
      </h2>
      <ul className="flex-1 overflow-y-auto p-2 space-y-3">
        {groups.map(({ viewer, comments }) => (
          <li
            key={viewer.id}
            className="p-4 rounded-lg bg-[var(--bg-panel-raised)] border border-[var(--border-subtle)]"
          >
            <div className="flex justify-between items-start gap-2">
              <div>
                <span className="text-lg font-semibold">
                  {viewer.starred && (
                    <span className="text-[var(--starred)] mr-1">★</span>
                  )}
                  @{viewer.uniqueId}
                </span>
                <p className="text-sm text-[var(--text-secondary)] mt-1">
                  {comments.length} unread
                </p>
              </div>
              <button
                type="button"
                className="text-sm min-h-[44px] px-2 text-[var(--accent)]"
                onClick={() =>
                  void lcd().viewers.star(sessionId, viewer.id, !viewer.starred)
                }
              >
                Star user
              </button>
            </div>
            <ul className="mt-3 space-y-2">
              {comments.map((c) => (
                <li key={c.id} className="text-[17px] pl-2 border-l-2 border-[var(--border-subtle)]">
                  {c.starred && (
                    <span className="text-[var(--starred)] mr-1">★</span>
                  )}
                  {c.text}
                </li>
              ))}
            </ul>
          </li>
        ))}
        {groups.length === 0 && (
          <li className="p-4 text-[var(--text-muted)]">No unread comments</li>
        )}
      </ul>
    </section>
  );
}
