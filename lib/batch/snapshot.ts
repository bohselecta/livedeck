import type { Comment, ReadBatch, Viewer } from "@/lib/types";

export type ViewerGroup = {
  viewer: Viewer;
  comments: Comment[];
};

export function selectUnreadForBatch(
  comments: Comment[],
  cutoffTime: string
): Comment[] {
  const cutoff = new Date(cutoffTime).getTime();
  return comments.filter(
    (c) =>
      c.status === "unread" && new Date(c.createdAt).getTime() <= cutoff
  );
}

export function groupByViewer(
  comments: Comment[],
  viewers: Viewer[]
): ViewerGroup[] {
  const viewerMap = new Map(viewers.map((v) => [v.id, v]));
  const groups = new Map<string, Comment[]>();

  for (const comment of comments) {
    const list = groups.get(comment.viewerId) ?? [];
    list.push(comment);
    groups.set(comment.viewerId, list);
  }

  const result: ViewerGroup[] = [];
  for (const [viewerId, groupComments] of groups) {
    const viewer = viewerMap.get(viewerId);
    if (viewer) {
      result.push({ viewer, comments: groupComments });
    }
  }
  return result;
}

export function sortViewerGroups(groups: ViewerGroup[]): ViewerGroup[] {
  return [...groups].sort((a, b) => {
    const aStarred =
      a.viewer.starred || a.comments.some((c) => c.starred) ? 1 : 0;
    const bStarred =
      b.viewer.starred || b.comments.some((c) => c.starred) ? 1 : 0;
    if (aStarred !== bStarred) return bStarred - aStarred;

    const unreadDiff = b.comments.length - a.comments.length;
    if (unreadDiff !== 0) return unreadDiff;

    const aOldest = Math.min(
      ...a.comments.map((c) => new Date(c.createdAt).getTime())
    );
    const bOldest = Math.min(
      ...b.comments.map((c) => new Date(c.createdAt).getTime())
    );
    if (aOldest !== bOldest) return aOldest - bOldest;

    return (
      new Date(a.viewer.createdAt).getTime() -
      new Date(b.viewer.createdAt).getTime()
    );
  });
}

export function flattenGroups(groups: ViewerGroup[]): string[] {
  return groups.flatMap((g) => g.comments.map((c) => c.id));
}

export function buildFrozenScript(
  groups: ViewerGroup[],
  mode: "exact" | "condensed" | "host_rewrite"
): string {
  const lines: string[] = [];
  for (const { viewer, comments } of groups) {
    const handle = `@${viewer.uniqueId}`;
    if (mode === "exact") {
      lines.push(`${handle} said:`);
      for (const c of comments) {
        lines.push(`- "${c.text}"`);
      }
    } else if (mode === "condensed") {
      const texts = comments.map((c) => c.text).join("; ");
      lines.push(`${handle}: ${texts}`);
    } else {
      lines.push(`${handle} — ${comments.length} comment(s)`);
      for (const c of comments) {
        lines.push(`  ${c.text}`);
      }
    }
    lines.push("");
  }
  return lines.join("\n").trim();
}

export function getActiveBatch(batches: ReadBatch[]): ReadBatch | undefined {
  return batches.find((b) => b.status === "active");
}

export function countWaitingUnread(
  comments: Comment[],
  activeBatch: ReadBatch | undefined
): number {
  if (!activeBatch) {
    return comments.filter((c) => c.status === "unread").length;
  }
  const cutoff = new Date(activeBatch.cutoffTime).getTime();
  return comments.filter(
    (c) =>
      c.status === "unread" && new Date(c.createdAt).getTime() > cutoff
  ).length;
}
