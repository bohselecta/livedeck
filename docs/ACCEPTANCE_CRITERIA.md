# Acceptance Criteria

## Product acceptance

A non-technical creator can:

1. Download an app.
2. Open it without terminal.
3. Run Demo Mode offline.
4. Start Manual Session.
5. Paste comments.
6. See comments grouped by viewer.
7. Start Catch-Up.
8. Read frozen script.
9. Mark Batch Read.
10. See newer comments waiting.
11. Export session.
12. Quit/relaunch.
13. See data persisted.
14. Use diagnostics if something fails.

## Core behavior acceptance

- Active batch does not mutate when new comments arrive.
- Manual Mode works without network.
- Demo Mode works without network.
- TikTok connector failure does not crash app.
- Exact Script Mode works without AI.
- Original comments are always available.
- Failed import lines do not disappear.
- Keyboard shortcuts do not trigger while typing.

## Desktop acceptance

- No normal user sees localhost.
- No normal user opens a browser.
- No normal user installs developer tools.
- Mac DMG builds.
- Windows installer builds.
- Linux AppImage/deb builds.
- User data stored under userData path.
- Diagnostics export works.
