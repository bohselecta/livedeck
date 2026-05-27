import { spawn } from "child_process";
import path from "path";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const electronPath = require("electron") as string;

const child = spawn(electronPath, ["."], {
  cwd: path.join(__dirname, ".."),
  stdio: "inherit",
  env: { ...process.env, ELECTRON_ENABLE_LOGGING: "1" },
});

child.on("close", (code) => process.exit(code ?? 0));
