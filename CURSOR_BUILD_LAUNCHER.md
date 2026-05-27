# Cursor Build Launcher — LIVE Comment Desk v4 Desktop Final

Paste this into Cursor Composer / Agent. This is the only launcher to use.

```txt
You are building LIVE Comment Desk v4 Desktop Final.

Read these files first:
- README.md
- AGENTS.md
- .cursorrules
- .cursor/rules/live-comment-desk.mdc
- docs/PRODUCT_SPEC.md
- docs/OPERATOR_UX_SPEC.md
- docs/DESIGN_SYSTEM.md
- docs/ARCHITECTURE.md
- docs/DESKTOP_DISTRIBUTION.md
- docs/PERSISTENCE_SPEC.md
- docs/INGESTION_SPEC.md
- docs/IMPLEMENTATION_PHASES.md
- docs/ACCEPTANCE_CRITERIA.md
- docs/TEST_PLAN.md
- docs/QA_MATRIX.md

First action:
Create a plan only at `.cursor/plans/desktop-v1-build-plan.md`.
Do not implement before writing the plan.

Product:
LIVE Comment Desk is a native-feeling desktop app for livestream community callers. It lets a non-technical creator download an app, open it, run a demo, paste/import/capture comments, group comments by viewer, create a frozen catch-up script, read it aloud, mark it read, export the session, quit, relaunch, and keep their data.

Critical product-shape rule:
Do not ship any normal-user experience that opens a browser, shows localhost, asks the user to run pnpm/npm/node, or feels like a developer preview. The app may internally run a local server, but that implementation detail must be hidden inside the Electron desktop shell.

Technology:
- Electron + electron-builder for desktop distribution.
- Next.js App Router + TypeScript + Tailwind for UI.
- Local-first data storage under Electron userData path.
- Prefer JSONL event log + atomic JSON snapshots for desktop v1.
- Optional SQLite/Prisma only if packaged builds are proven across macOS, Windows, and Linux.
- No cloud auth.
- No required TikTok login.
- No analytics or telemetry by default.

Normal-user surfaces only:
1. Native app window
2. Native app menu
3. Installer
4. First-run welcome
5. Demo Mode
6. Operator Desk
7. Reader Mode
8. Settings
9. Diagnostics/recovery screens

Core workflow:
1. Start app
2. First-run screen: Start Demo / Start Manual Session / Connect TikTok LIVE / Import Comments
3. Comments enter Inbox
4. Comments group by viewer in Queue
5. User clicks Start Catch-Up
6. App freezes unread comments up to cutoff time
7. App generates large readable script
8. New comments wait for next batch
9. User clicks Mark Batch Read
10. Export/history/persistence works

Non-negotiable behavior:
- Manual Mode works immediately and offline.
- Demo Mode works immediately and offline.
- TikTok Capture is experimental and must never break the app.
- If TikTok capture fails, show: "TikTok capture is unavailable. Manual Mode is still active."
- Exact Script Mode works without AI.
- AI summaries are optional and never replace originals.
- User data persists after quit/relaunch.
- Exports work on Mac/Windows/Linux.
- Diagnostics export works on Mac/Windows/Linux.

Implementation phases:
Phase 0: Create the plan and inspect repo state.
Phase 1: Build core data model, JSONL/snapshot data store, parser, demo data.
Phase 2: Build Operator Desk web UI: Inbox / Queue / Catch-Up Script.
Phase 3: Implement frozen batch snapshot logic and tests.
Phase 4: Build Reader Mode and keyboard shortcuts.
Phase 5: Add Electron shell that hides localhost and opens native app window.
Phase 6: Add desktop-safe userData paths, diagnostics, recovery mode.
Phase 7: Add electron-builder packaging for macOS, Windows, Linux.
Phase 8: Add GitHub Actions release workflow and artifact naming.
Phase 9: Add experimental TikTok connector adapter behind kill-switch.
Phase 10: Add optional AI scripting adapter and settings.
Phase 11: Run verification and write final build report.

Build order rule:
Do not start with TikTok capture. Do not start with AI. Ship Manual Mode + Demo Mode + frozen batches first.

Verification after every phase:
- pnpm test
- pnpm verify
- pnpm build:web
- desktop package smoke test where possible

Final response from Cursor must include:
- changed files
- commands to run dev and desktop app
- commands to build platform artifacts
- what was actually tested
- what remains hardware/signing-dependent
- any secrets needed for signing/notarization
- artifact paths
```
