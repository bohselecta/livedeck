# Implementation Phases

## Phase 0 — Plan

Create `.cursor/plans/desktop-v1-build-plan.md`. No implementation before this.

## Phase 1 — Core model and storage

- Type definitions
- JSONL event log
- atomic snapshots
- parser
- demo data

## Phase 2 — Web UI core

- first-run screen
- Operator Desk
- Inbox / Queue / Catch-Up Script
- Manual Mode

## Phase 3 — Batch logic

- frozen batch snapshots
- mark read
- undo
- tests

## Phase 4 — Reader Mode

- full-screen teleprompter view
- shortcuts
- large type

## Phase 5 — Electron shell

- native app window
- hidden internal server or static shell
- no localhost visible
- native menu
- data paths

## Phase 6 — Diagnostics/recovery

- logs
- export diagnostics
- recovery mode

## Phase 7 — Packaging

- electron-builder config
- mac/win/linux targets
- artifact naming

## Phase 8 — CI

- GitHub Actions matrix
- release draft artifacts
- unsigned alpha fallback

## Phase 9 — TikTok experimental adapter

- handle parsing
- connection states
- graceful failure
- kill-switch

## Phase 10 — AI scripting adapter

- optional
- exact mode remains non-AI

## Phase 11 — Verification and release report

- tests
- verify script
- QA notes
- artifact paths
