// WebdriverIO config for ClockTool end-to-end tests (ADR 0009).
// Builds a debug binary, gives the app a fresh data folder (ADR 0012),
// and drives it through tauri-driver and msedgedriver.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const projectRoot = path.resolve(here, "..");
const application = path.resolve(projectRoot, "src-tauri", "target", "debug", "clocktool.exe");

let tauriDriver;
let isExiting = false;

function closeTauriDriver() {
  isExiting = true;
  tauriDriver?.kill();
}

export const config = {
  // Warnings and errors only; INFO dumps the source of every injected script.
  logLevel: "warn",
  host: "127.0.0.1",
  port: 4444,
  specs: ["./specs/**/*.e2e.js"],
  maxInstances: 1,
  capabilities: [
    {
      maxInstances: 1,
      "tauri:options": { application },
    },
  ],
  reporters: ["spec"],
  framework: "mocha",
  mochaOpts: { ui: "bdd", timeout: 60000 },

  onPrepare: () => {
    // WebdriverIO adds a module loader to NODE_OPTIONS; nested pnpm must not inherit it.
    console.log(`[e2e] NODE_OPTIONS from runner: ${process.env.NODE_OPTIONS ?? "(unset)"}`);
    const buildEnvironment = { ...process.env };
    delete buildEnvironment.NODE_OPTIONS;
    const build = spawnSync("pnpm", ["tauri", "build", "--debug", "--no-bundle"], {
      cwd: projectRoot,
      stdio: "inherit",
      shell: true,
      env: buildEnvironment,
    });
    if (build.status !== 0) {
      // A thrown error here is only logged by WebdriverIO, so exit to stop the run.
      console.error(`[e2e] debug build failed with exit code ${build.status}`);
      process.exit(1);
    }
  },

  beforeSession: () => {
    process.env.CLOCKTOOL_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "clocktool-e2e-"));
    const cargoHome = process.env.CARGO_HOME ?? path.resolve(os.homedir(), ".cargo");
    const cargoBin = path.join(cargoHome, "bin");
    const nativeDriver = path.join(cargoBin, "msedgedriver.exe");
    tauriDriver = spawn(path.join(cargoBin, "tauri-driver.exe"), ["--native-driver", nativeDriver], {
      stdio: [null, process.stdout, process.stderr],
      env: process.env,
    });
    tauriDriver.on("error", (error) => {
      console.error("tauri-driver error:", error);
      process.exit(1);
    });
    tauriDriver.on("exit", (code) => {
      if (!isExiting) {
        console.error("tauri-driver exited with code:", code);
        process.exit(1);
      }
    });
  },

  afterSession: () => {
    closeTauriDriver();
  },
};

for (const signal of ["exit", "SIGINT", "SIGTERM", "SIGBREAK"]) {
  process.on(signal, closeTauriDriver);
}
