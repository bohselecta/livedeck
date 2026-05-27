# LIVE Comment Desk Skill

Use this skill when implementing or modifying LIVE Comment Desk.

## Product invariant

`comments in → grouped by viewer → frozen catch-up script → mark read → next batch`

## Core entities

- Session
- Viewer
- Comment
- ReadBatch
- BatchItem
- IngestEvent
- ImportError
- AppSetting
- DiagnosticLog

## Required modes

- Demo Mode
- Manual Mode
- Import Mode
- Experimental TikTok Capture
- Optional AI Scripting

## Batch snapshot rule

When the operator starts a catch-up batch:

1. Record `cutoffTime = now`.
2. Select unread comments where `createdAt <= cutoffTime`.
3. Group by viewer.
4. Sort by priority.
5. Freeze those comments into the batch.
6. Mark them `batched`.
7. Do not mutate the active script when newer comments arrive.

When batch is marked read:
1. Mark all batch comments `read`.
2. Mark batch `completed`.
3. Preserve export/history.
4. Allow undo for a short period.

## Live UX rule

The app is used while someone is on mic. Optimize for calm, obvious, large, stable interfaces.
