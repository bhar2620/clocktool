// `pnpm develop` runs `tauri dev` with data in tmp/data/<worktree folder name>, so parallel worktrees and
// dev runs never share or touch real data (ADR 0012).
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataFolder = path.join(projectRoot, "tmp", "data", path.basename(projectRoot));
fs.mkdirSync(dataFolder, { recursive: true });
console.warn(`ClockTool dev data: ${dataFolder}`);

const child = spawn("pnpm", ["tauri", "dev", ...process.argv.slice(2)], {
  cwd: projectRoot,
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, CLOCKTOOL_DATA_DIR: dataFolder },
});
child.on("exit", (code) => process.exit(code ?? 1));
