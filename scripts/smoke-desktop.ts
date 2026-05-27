/**
 * Desktop smoke: compile electron main and verify entry exists.
 * Full GUI launch is manual/CI with display.
 */
import fs from "fs";
import path from "path";
import { execSync } from "child_process";

const root = path.join(__dirname, "..");
const mainJs = path.join(root, "electron", "dist", "main.js");

console.log("Compiling Electron main...");
execSync("node scripts/build-electron.mjs", { cwd: root, stdio: "inherit" });

if (!fs.existsSync(mainJs)) {
  console.error("❌ electron/dist/main.js missing after compile");
  process.exit(1);
}

console.log("✅ Desktop smoke: electron main compiled");
