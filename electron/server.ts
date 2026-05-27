import http from "http";
import path from "path";
import { spawn, ChildProcess } from "child_process";
import fs from "fs";

export type ServerHandle = {
  port: number;
  url: string;
  stop: () => Promise<void>;
};

export async function startNextServer(
  isDev: boolean,
  standaloneDir: string,
  resourcesPath?: string
): Promise<ServerHandle> {
  if (isDev) {
    const port = 3000;
    return {
      port,
      url: `http://127.0.0.1:${port}`,
      stop: async () => {},
    };
  }

  const serverPath = path.join(standaloneDir, "server.js");

  if (!fs.existsSync(serverPath)) {
    throw new Error(
      `Next standalone server not found at ${serverPath}. Run pnpm build:web first.`
    );
  }

  const port = await getAvailablePort();

  const child: ChildProcess = spawn(process.execPath, [serverPath], {
    cwd: standaloneDir,
    env: {
      ...process.env,
      PORT: String(port),
      HOSTNAME: "127.0.0.1",
      RESOURCES_PATH: resourcesPath ?? standaloneDir,
    },
    stdio: "pipe",
  });

  await waitForServer(port, 60_000);

  return {
    port,
    url: `http://127.0.0.1:${port}`,
    stop: async () => {
      child.kill("SIGTERM");
    },
  };
}

function getAvailablePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const server = http.createServer();
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (!addr || typeof addr === "string") {
        reject(new Error("Could not get port"));
        return;
      }
      const port = addr.port;
      server.close(() => resolve(port));
    });
  });
}

function waitForServer(port: number, timeoutMs: number): Promise<void> {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.get(`http://127.0.0.1:${port}`, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Server did not start on port ${port}`));
        } else {
          setTimeout(check, 200);
        }
      });
    };
    check();
  });
}
