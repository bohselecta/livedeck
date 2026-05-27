# Security Spec

## Electron settings

BrowserWindow must use:

```ts
webPreferences: {
  nodeIntegration: false,
  contextIsolation: true,
  sandbox: true,
  preload: path.join(__dirname, "preload.js")
}
```

If `sandbox: true` blocks a required preload function, document why before relaxing it. Do not disable `contextIsolation`.

## Renderer limits

Renderer cannot:
- read/write files
- spawn processes
- import Node modules
- access secrets
- navigate arbitrary URLs
- open arbitrary windows

## Preload

- Minimal API only.
- Use `contextBridge`.
- Validate payloads.
- Do not expose raw `ipcRenderer`.

## Local server

If using internal server:
- bind to `127.0.0.1`
- random free port
- no LAN exposure
- no visible URL to user
- health endpoint only for local app

## External links

Use allowlist:
- project download page
- documentation/support page
- GitHub releases if used

## TikTok connector

- Run in main/worker only.
- Catch all exceptions.
- Never crash app.
- No credential capture.
