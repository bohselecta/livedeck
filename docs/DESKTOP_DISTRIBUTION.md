# Desktop Distribution

## Product target

A normal app download, not a developer setup.

## Packaging technology

Use Electron + electron-builder.

Targets:

### macOS

- `dmg`
- `zip` for update compatibility if updater is later enabled
- arm64 first
- x64 second
- universal only after testing

### Windows

- NSIS installer x64
- Portable ZIP x64
- arm64 later only after testing

### Linux

- AppImage x64
- deb x64
- rpm optional later
- arm64 optional later

## User-facing install

### Mac

Download DMG → drag/open LIVE Comment Desk → launch from Applications.

### Windows

Download Setup.exe → install per-user → launch from Start Menu.

Portable ZIP available for users who cannot install apps.

### Linux

Download AppImage → mark executable if needed → launch.

Download deb for Ubuntu/Mint/Debian-style systems.

## Artifact naming

```txt
LIVE-Comment-Desk-0.1.0-alpha.1-mac-arm64.dmg
LIVE-Comment-Desk-0.1.0-alpha.1-mac-x64.dmg
LIVE-Comment-Desk-0.1.0-alpha.1-win-x64-setup.exe
LIVE-Comment-Desk-0.1.0-alpha.1-win-x64-portable.zip
LIVE-Comment-Desk-0.1.0-alpha.1-linux-x64.AppImage
LIVE-Comment-Desk-0.1.0-alpha.1-linux-x64.deb
```

## Release channels

- alpha: internal/Hayden testers
- beta: community testers
- stable: normal users

## Auto-update policy

Do not block v1 on auto-update.

First public test:
- Help → Check for Updates
- Opens GitHub Releases/download page or shows latest version notice.

Signed beta:
- Add electron-updater only after packaging is stable.
- macOS and Windows updater paths require signing.
- Linux remains manual download unless AppImage updater is proven.

## No false promises

Never say "bug-free."

Use:
- "tested on Mac, Windows, and Linux"
- "TikTok Capture is experimental"
- "Manual Mode is the reliable fallback"
