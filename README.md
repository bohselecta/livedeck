# LIVE Comment Desk

**A calm, local-first desktop command desk for livestream community callers.**

Turn live comments into grouped, frozen catch-up scripts you can read on mic—without Post-it chaos. Built for creators who should not need a terminal, a browser tab, or visible `localhost` to do their job.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D22-brightgreen)](package.json)
[![pnpm](https://img.shields.io/badge/pnpm-10+-orange)](package.json)

---

## Why this exists

During a live, comments keep arriving while you are on camera. LIVE Comment Desk helps you:

1. **Capture or paste** comments (Manual Mode, Demo Mode, import, or experimental TikTok Capture).
2. **Group by viewer** in a clear queue.
3. **Freeze** unread comments into a catch-up batch at a cutoff time.
4. **Read** a large, stable script (Operator Desk or Reader Mode).
5. **Mark the batch read** and move on—newer comments wait for the next batch.

```txt
comments in → grouped by viewer → frozen catch-up script → mark read → next batch
```

---

## For streamers (download & use)

Normal users install the desktop app—**not** a website.

| Platform | Install |
|----------|---------|
| macOS | `.dmg` (Apple Silicon or Intel) |
| Windows | NSIS `.exe` or portable `.zip` |
| Linux | `.AppImage` or `.deb` |

After opening **LIVE Comment Desk**:

1. **Start Demo** — offline walkthrough in under a minute.
2. **Start Manual Session** — paste lines like `@maya: what camera is that?`
3. **Start Catch-Up** — freezes the current unread queue into a script.
4. **Mark Batch Read** — clears the batch; later comments stay queued.
5. Quit and relaunch — your data remains on this computer.

**Manual Mode** is the reliable core. **Demo Mode** works offline. **TikTok Capture** is experimental; if it fails you will see: *TikTok capture is unavailable. Manual Mode is still active.*

No visible `localhost` in the product UI—the Electron shell hides the internal server.

### Privacy

- **Local-first** — sessions, comments, and batches stay on your machine.
- **No cloud auth** and **no analytics** by default.
- **Diagnostics export** omits full comment text unless you opt in.

Data lives under the app user-data folder (see [Where data is stored](#where-data-is-stored)), never inside the install directory.

---

## Features

| Area | What you get |
|------|----------------|
| **Operator Desk** | Inbox, viewer queue, frozen catch-up script, source status, import errors |
| **Reader Mode** | Full-screen teleprompter with large type and keyboard shortcuts |
| **Batch logic** | Cutoff freeze, starred/oldest sorting, mark read + undo |
| **Manual paste** | `@user:`, `user:`, `user -`, tab-separated, `[12:41]` timestamps |
| **Import** | CSV or text; failed lines go to **Import Errors** for edit/re-import |
| **Exports** | Session JSON, CSV, read-batch Markdown, diagnostics bundle |
| **Settings** | Density, high contrast, reduced motion, script mode, data folder |

---

## Screenshots

_Add screenshots of Welcome, Operator Desk, and Reader Mode here after your first release build._

---

## For developers

### Requirements

- **Node.js** 22+
- **pnpm** 10+
- **Python 3** (for `scripts/verify_build.py`)

### Quick start

```bash
git clone https://github.com/bohselecta/livedeck.git
cd livedeck
pnpm install
pnpm verify
pnpm desktop:dev    # native window + dev UI (recommended)
```

`pnpm dev` runs only the Next.js UI on `127.0.0.1:3000` for front-end work—it is **not** the normal end-user experience.

### Scripts

| Command | Purpose |
|---------|---------|
| `pnpm desktop:dev` | Electron + Next dev server |
| `pnpm build:web` | Production Next standalone bundle |
| `pnpm desktop:build` | Web build + Electron bundle |
| `pnpm desktop:pack` | Package for **current OS** (electron-builder) |
| `pnpm desktop:pack:mac` | macOS DMG + ZIP (arm64 + x64) |
| `pnpm desktop:pack:win` | Windows NSIS + portable ZIP |
| `pnpm desktop:pack:linux` | Linux AppImage + deb |
| `pnpm test` | Vitest unit tests |
| `pnpm test:e2e` | Playwright UI smoke |
| `pnpm test:desktop` | Electron compile smoke |
| `pnpm lint` / `pnpm typecheck` | Code quality |
| `pnpm verify` | Spec gate + typecheck + unit tests |

### Where data is stored

In Electron:

```txt
app.getPath("userData")/live-comment-desk/
  settings.json
  sessions/<sessionId>/
    events.jsonl      # append-only event log
    snapshot.json     # atomic state snapshot
  exports/
  logs/
  diagnostics/
```

Desktop v1 uses **JSONL + atomic JSON snapshots** (not SQLite) for reliable cross-platform packaging.

### Release artifact names

```txt
LIVE-Comment-Desk-<version>-mac-arm64.dmg
LIVE-Comment-Desk-<version>-mac-x64.dmg
LIVE-Comment-Desk-<version>-win-x64-setup.exe
LIVE-Comment-Desk-<version>-win-x64-portable.zip
LIVE-Comment-Desk-<version>-linux-x64.AppImage
LIVE-Comment-Desk-<version>-linux-x64.deb
```

Unsigned alpha builds work without signing secrets. Production signing: see [`docs/SIGNING_AND_NOTARIZATION.md`](docs/SIGNING_AND_NOTARIZATION.md).

CI packages on tag push `v*` via [`.github/workflows/desktop-release.yml`](.github/workflows/desktop-release.yml).

### Architecture (short)

```txt
Electron Main  →  DataStore (JSONL/snapshots), IPC, optional sources
Preload        →  typed window.liveCommentDesk API
Next.js UI     →  Welcome, Desk, Reader, Settings, Recovery
```

Details: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md).

### Verification before release

```bash
pnpm verify
pnpm test:e2e
pnpm desktop:pack   # on each target OS you ship
```

---

## Documentation

| Doc | Topic |
|-----|--------|
| [`docs/PRODUCT_SPEC.md`](docs/PRODUCT_SPEC.md) | Product goals and modes |
| [`docs/OPERATOR_UX_SPEC.md`](docs/OPERATOR_UX_SPEC.md) | Desk layout and flows |
| [`docs/BATCH_SNAPSHOT_SPEC.md`](docs/BATCH_SNAPSHOT_SPEC.md) | Frozen batch rules |
| [`docs/DESKTOP_DISTRIBUTION.md`](docs/DESKTOP_DISTRIBUTION.md) | Installers and platforms |
| [`docs/SUPPORT_TROUBLESHOOTING.md`](docs/SUPPORT_TROUBLESHOOTING.md) | User support |
| [`AGENTS.md`](AGENTS.md) | Contributor/agent guidelines |

---

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Please run `pnpm verify` before opening a PR.

## Security

See [SECURITY.md](SECURITY.md) for how to report vulnerabilities responsibly.

---

## License

This project is licensed under the **[MIT License](LICENSE)**.

You are free to use, copy, modify, merge, publish, distribute, sublicense, and sell copies of the software, subject to the license terms. The software is provided **as is**, without warranty.

---

## Acknowledgments

Built for livestream operators who need clarity under pressure—not another developer-only localhost tool.
