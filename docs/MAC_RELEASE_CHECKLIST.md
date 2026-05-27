# Mac Release Checklist

## Targets

- macOS arm64 DMG
- macOS x64 DMG
- optional universal after testing

## Signing/notarization

- Developer ID Application certificate
- Hardened runtime enabled
- Notarize with Apple notarytool
- Staple notarization ticket
- Verify Gatekeeper

Commands to document/run:

```bash
spctl --assess --type execute --verbose "LIVE Comment Desk.app"
xcrun stapler validate "LIVE Comment Desk.app"
```

## QA

- Fresh install from downloaded DMG
- Launch from Applications
- No localhost/browser
- Demo Mode works offline
- Manual Mode paste works
- Batch snapshot works
- Reader Mode full screen works
- Quit/relaunch persists data
- Export works
- Open Data Folder works
- Export Diagnostics works
- TikTok connector failure does not crash
