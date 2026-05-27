# Windows Release Checklist

## Targets

- NSIS installer x64
- portable ZIP x64

## Installer

- Per-user install by default
- Start Menu shortcut
- optional Desktop shortcut
- no admin required
- uninstaller does not delete user data by default

## Signing

- Sign beta/stable installer and executable.
- Unsigned alpha artifacts must be clearly labeled unsigned.
- Do not promise SmartScreen warnings disappear immediately.

## QA

- Windows 11 x64 fresh install
- Windows 10 x64 if possible
- Launch from Start Menu
- No terminal window flashes
- No localhost/browser
- Demo Mode works offline
- Manual Mode works
- Quit/relaunch persists
- Export to Downloads works
- Portable ZIP launches
- Uninstall/reinstall keeps data
- Diagnostics export works
- TikTok connector failure does not crash
