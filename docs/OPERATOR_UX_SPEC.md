# Operator UX Spec

## Mental model

```txt
Inbox → Queue → Catch-Up Script
```

## First-run screen

Title: **LIVE Comment Desk**

Subtitle: **Turn live comments into calm, readable catch-up scripts.**

Actions:

- Start Demo
- Start Manual Session
- Connect TikTok LIVE
- Import Comments

Footer copy:

```txt
Your comment data is stored locally on this computer.
TikTok Capture is experimental. Manual Mode always works.
```

## Main app layout

Three-column cockpit:

### Left: Inbox

Raw incoming comments. Reverse chronological or live chronological toggle.

Row:

```txt
12:41:08  @maya
what camera is that?
[star] [skip]
```

### Center: Queue

Grouped by viewer.

Card:

```txt
@maya
2 unread · oldest 01:22 ago
- what camera is that?
- sorry if you answered already
[Add to Batch] [Star User] [Skip User]
```

Sort order:
1. Starred viewer/comment
2. Most unread comments
3. Oldest unread comment
4. New viewers

### Right: Catch-Up Script

Frozen active batch.

Header:

```txt
CHAT CATCH-UP #4
FROZEN AT 12:43:02
12 comments · 5 viewers
Newer comments are waiting for Batch #5.
```

Body exact mode:

```txt
@maya said:
- "what camera is that?"
- "sorry if you answered already"

@drew said:
- "corgi cam please"
```

Actions:
- Start Catch-Up
- Mark Batch Read
- Undo
- Copy Script
- Reader Mode
- Export Batch

## Reader Mode

Teleprompter-like full-screen view.

Top:
- batch number
- frozen time
- progress
- source status

Main:
- one viewer block at a time or full batch mode
- very large comments
- original text preserved

Footer:
- next viewer preview
- shortcuts
- "Newer comments waiting: 8"

## Source status bar

Always visible in Operator Desk:

```txt
Source: Manual · Ready
Source: TikTok experimental · Connected · @sirslopalot · 184 comments · last event 2s ago
Source: TikTok experimental · Failed · Manual Mode is still active
```

## Load TikTok LIVE UX

Input label:

```txt
TikTok handle or LIVE URL
```

Accepted:
- `@sirslopalot`
- `sirslopalot`
- `https://www.tiktok.com/@sirslopalot/live`
- `https://www.tiktok.com/@sirslopalot`

Short share links are not required in v1.

Helper:

```txt
Handles are most reliable. Short share links are not supported yet.
```

## Manual Mode import box

Label:

```txt
Paste comments
```

Supported:
- `@maya: what camera is that?`
- `maya: what camera is that?`
- `maya - what camera is that?`
- `maya<TAB>what camera is that?`
- `[12:41] @maya: what camera is that?`

Failed lines must go to Import Errors and not disappear.

## Live safety

- Space does not mark read while typing.
- Mark Batch Read has Undo for at least 10 seconds.
- Delete Session requires confirmation.
- Stop Capture never deletes comments.
- Starting a new batch while one is active requires completing/cancelling current batch.

## App menu

### macOS

LIVE Comment Desk:
- About
- Settings
- Check for Updates
- Open Data Folder
- Export Diagnostics
- Quit

Session:
- New Session
- Start Catch-Up
- Mark Batch Read
- Export Session

View:
- Operator Desk
- Reader Mode
- Zoom In
- Zoom Out
- Toggle Full Screen

Help:
- Troubleshooting
- Privacy & Local Storage

## Keyboard shortcuts

- Cmd/Ctrl+N: New Session
- Cmd/Ctrl+F: Search
- Cmd/Ctrl+E: Export Session
- Cmd/Ctrl+,: Settings
- B: Start Catch-Up
- Space: Mark current batch read, only when safe
- S: Star
- X: Skip
- C: Copy Script
- 1: Exact Mode
- 2: Condensed Mode
- 3: Host Rewrite Mode
- Esc: exit modal/reader focus
