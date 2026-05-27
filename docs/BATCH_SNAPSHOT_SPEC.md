# Batch Snapshot Spec

## Why this matters

The host cannot read a moving script while live. Starting a catch-up must freeze the script.

## Start Catch-Up algorithm

```ts
function startCatchUp(sessionId: string) {
  const cutoffTime = now();

  const comments = findComments({
    sessionId,
    status: "unread",
    createdAtLte: cutoffTime
  });

  const grouped = groupByViewer(comments);

  const sortedGroups = sortGroups(grouped, [
    starredFirst,
    mostUnread,
    oldestUnread,
    newViewers
  ]);

  const batch = createReadBatch({
    sessionId,
    cutoffTime,
    status: "active",
    commentIds: flatten(sortedGroups)
  });

  markCommentsAsBatched(batch.commentIds, batch.id);

  return renderFrozenScript(batch.id);
}
```

## Invariant

After a batch becomes active, new comments must not alter that batch.

## Mark Batch Read

```ts
function markBatchRead(batchId: string) {
  markBatchComments("read");
  markBatch("completed");
  createUndoToken(10_000);
}
```

## Undo

For at least 10 seconds:
- restore comments to `batched` or `unread` according to previous state
- restore batch to `active`
- log undo event

## Tests

Must test:
- comments after cutoff do not appear in active batch
- starred comments sort first
- repeated user comments group together
- mark read clears unread queue
- undo works
