import {
  app,
  BrowserWindow,
  Menu,
  shell,
  session as electronSession,
} from "electron";
import path from "path";
import { initDataStore, registerIpcHandlers } from "./ipc/handlers";
import { startNextServer } from "./server";

const isDev = !app.isPackaged;
let mainWindow: BrowserWindow | null = null;
let serverHandle: { stop: () => Promise<void> } | null = null;

async function createWindow(url: string): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: "LIVE Comment Desk",
    show: false,
    backgroundColor: "#0d1117",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      sandbox: true,
    },
  });

  mainWindow.once("ready-to-show", () => mainWindow?.show());

  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (isAllowedExternalUrl(target)) {
      void shell.openExternal(target);
    }
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, target) => {
    const current = mainWindow?.webContents.getURL() ?? "";
    if (!target.startsWith("http://127.0.0.1") && target !== current) {
      event.preventDefault();
    }
  });

  await mainWindow.loadURL(url);
}

function isAllowedExternalUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function buildMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: "File",
      submenu: [
        {
          label: "New Session",
          accelerator: "CmdOrCtrl+N",
          click: () => mainWindow?.webContents.send("menu:new-session"),
        },
        {
          label: "Export Session",
          accelerator: "CmdOrCtrl+E",
          click: () => mainWindow?.webContents.send("menu:export-session"),
        },
        { type: "separator" },
        { role: "quit" },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
        { role: "selectAll" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "toggleDevTools", visible: isDev },
        { type: "separator" },
        { role: "resetZoom" },
        { role: "zoomIn" },
        { role: "zoomOut" },
        { type: "separator" },
        { role: "togglefullscreen" },
      ],
    },
    {
      label: "Settings",
      submenu: [
        {
          label: "Preferences…",
          accelerator: "CmdOrCtrl+,",
          click: () => mainWindow?.webContents.send("menu:settings"),
        },
        {
          label: "Open Data Folder",
          click: () => void mainWindow?.webContents.send("menu:open-data"),
        },
      ],
    },
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(async () => {
  electronSession.defaultSession.webRequest.onHeadersReceived(
    (details, callback) => {
      callback({
        responseHeaders: {
          ...details.responseHeaders,
          "Content-Security-Policy": [
            "default-src 'self' http://127.0.0.1:*; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data:;",
          ],
        },
      });
    }
  );

  initDataStore(app.getPath("userData"));
  registerIpcHandlers(() => mainWindow);

  const projectRoot = isDev
    ? path.join(__dirname, "..")
    : path.join(process.resourcesPath, "standalone");

  const handle = await startNextServer(isDev, projectRoot, isDev ? projectRoot : process.resourcesPath);
  serverHandle = handle;
  buildMenu();
  await createWindow(handle.url);

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      void createWindow(handle.url);
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", async () => {
  if (serverHandle) await serverHandle.stop();
});
