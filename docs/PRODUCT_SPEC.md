# Product Spec — LIVE Comment Desk v4 Desktop Final

## Product

LIVE Comment Desk is a native-feeling desktop app for livestream community callers.

It helps a caller capture or import public LIVE comments, group comments by viewer, track unread/read/skipped/starred status, and generate frozen read-aloud scripts for stream interruptions.

## Target user

A creative livestream operator who may be excellent at AI video, story, hosting, and community management, but does not want to run terminal commands, understand local servers, or debug developer tooling.

## Core promise

Stop handwriting Post-it notes. Never lose track of who said what since the last interruption.

## Product shape

Normal users download and open an app. They never see the web architecture.

```txt
Mac: DMG → LIVE Comment Desk.app
Windows: Setup.exe or portable ZIP → LIVE Comment Desk.exe
Linux: AppImage/deb → LIVE Comment Desk
```

## Primary workflow

1. Launch app.
2. Choose Start Demo, Start Manual Session, Connect TikTok LIVE, or Import Comments.
3. Comments arrive in Inbox.
4. Comments group by viewer in Queue.
5. Operator clicks Start Catch-Up.
6. App freezes unread comments into current batch.
7. Operator reads large script.
8. Operator clicks Mark Batch Read.
9. Later comments remain queued for next batch.
10. Session can be exported and reopened later.

## MVP modes

### Demo Mode

Offline, bundled demonstration data. Proves the full product in under 60 seconds.

### Manual Mode

Reliable mode. Operator pastes comments in supported formats.

### Import Mode

CSV/text import for session recovery and testing.

### Experimental TikTok Capture

Optional source adapter. It must be isolated, kill-switchable, and allowed to fail without breaking the app.

### AI Scripting

Optional. Exact mode works without AI.

## What the product does not do

- It does not auto-speak comments.
- It does not post to TikTok.
- It does not require TikTok login.
- It does not depend on cloud auth.
- It does not replace original comments with AI summaries.
- It does not promise official TikTok API support.

## North-star line

A native-feeling desktop command desk for live comment callers.
