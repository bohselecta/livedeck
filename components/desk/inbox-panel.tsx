"use client";

import type { Comment, SessionState, Viewer } from "@/lib/types";
import { lcd } from "@/lib/client/api";

function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function InboxPanel({
  state,
  sessionId,
}: {
  state: SessionState;
  sessionId: string;
}) {
  const viewerMap = new Map(state.viewers.map((v) => [v.id, v]));
  const recent = [...state.comments]
    .sort(
      (a, b) =>
        new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime()
    )
    .slice(0, 100);

  return (
    <section className="panel flex flex-col h-full overflow-hidden">
      <h2 className="px-4 py-3 font-semibold border-b border-[var(--border-subtle)]">
        Inbox
      </h2>
      <ul className="flex-1 overflow-y-auto divide-y divide-[var(--border-subtle)]">
        {recent.map((c) => (
          <InboxRow
            key={c.id}
            comment={c}
            viewer={viewerMap.get(c.viewerId)}
            sessionId={sessionId}
          />
        ))}
        {recent.length === 0 && (
          <li className="p-4 text-[var(--text-muted)]">No comments yet</li>
        )}
      </ul>
    </section>
  );
}

function InboxRow({
  comment,
  viewer,
  sessionId,
}: {
  comment: Comment;
  viewer?: Viewer;
  sessionId: string;
}) {
  return (
    <li className="p-3 text-base hover:bg-[var(--bg-panel-raised)]">
      <div className="flex justify-between gap-2">
        <span className="timestamp">{formatTime(comment.receivedAt)}</span>
        <span className="text-[var(--text-muted)] text-xs">{comment.status}</span>
      </div>
      <div className="font-medium mt-1">@{viewer?.uniqueId ?? "unknown"}</div>
      <p className="mt-1 text-[17px]">{comment.text}</p>
      <div className="flex gap-2 mt-2">
        <button
          type="button"
          className="text-sm text-[var(--starred)] min-h-[44px] px-2"
          onClick={() =>
            void lcd().comments.star(sessionId, comment.id, !comment.starred)
          }
        >
          {comment.starred ? "★" : "☆"} Star
        </button>
        {comment.status === "unread" && (
          <button
            type="button"
            className="text-sm text-[var(--text-muted)] min-h-[44px] px-2"
            onClick={() => void lcd().comments.skip(sessionId, comment.id)}
          >
            Skip
          </button>
        )}
      </div>
    </li>
  );
}
