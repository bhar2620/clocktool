// Checks conventions ESLint cannot see (docs/decisions/0017):
// full-word directory names, no version suffixes in file names, snake_case Rust files,
// Rust and TypeScript file length, and TODO or FIXME only with a ticket id.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const ABBREVIATIONS = new Set([
  "arg", "args", "arr", "btn", "cfg", "conf", "config", "ctx", "cur", "dir", "doc", "docs",
  "e2e", "env", "fn", "func", "img", "impl", "lib", "libs", "misc", "msg", "num", "obj",
  "param", "params", "pkg", "prev", "req", "res", "src", "str", "temp", "tmp", "util",
  "utils", "val",
]);
// Kept on purpose: universal or tool-mandated names (kickoff Path clash answer, ADR 0017).
const ALLOWED_DIRECTORIES = new Set(["docs", "tmp", "src", "src-tauri", "e2e"]);
const ALLOWED_FILES = new Set(["lib.rs", "main.rs", "build.rs", "vite-env.d.ts"]);
const VERSION_SUFFIX = /[-_.](\d+|v\d+|legacy|old|new|copy|final|backup|bak)$/i;
const TICKETLESS_TODO = /\b(TODO|FIXME)\b(?!\([A-Z][A-Z0-9]*-\d+\))/;
const CODE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".mjs", ".rs"]);
const WARN_LINES = 400;
const MAX_LINES = 600;

function listFiles() {
  const output = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard"], {
    encoding: "utf8",
  });
  return output.split("\n").filter(Boolean);
}

function stemOf(fileName) {
  return fileName.replace(/\.d\.ts$/, "").replace(/\.(test|e2e)$/, "").split(".")[0];
}

function countCodeLines(text) {
  let isInBlockComment = false;
  let count = 0;
  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();
    if (isInBlockComment) {
      isInBlockComment = !line.includes("*/");
      continue;
    }
    if (line.startsWith("/*")) {
      isInBlockComment = !line.includes("*/");
      continue;
    }
    if (line === "" || line.startsWith("//")) {
      continue;
    }
    count += 1;
  }
  return count;
}

function checkDirectories(filePath, errors) {
  for (const directory of path.posix.dirname(filePath).split("/")) {
    if (directory === "." || ALLOWED_DIRECTORIES.has(directory)) {
      continue;
    }
    const words = directory.toLowerCase().split(/[-_]/);
    if (words.some((word) => ABBREVIATIONS.has(word))) {
      errors.push(`${filePath}: directory "${directory}" uses an abbreviation; use full words`);
    }
  }
}

function checkFileName(filePath, errors) {
  const fileName = path.posix.basename(filePath);
  if (ALLOWED_FILES.has(fileName)) {
    return;
  }
  const stem = stemOf(fileName);
  if (VERSION_SUFFIX.test(stem)) {
    errors.push(`${filePath}: version suffix in file name; change the file instead of copying it`);
  }
  if (filePath.endsWith(".rs") && !/^[a-z][a-z0-9_]*$/.test(stem)) {
    errors.push(`${filePath}: Rust file names are snake_case`);
  }
  if (filePath.endsWith(".rs") && stem.split("_").some((word) => ABBREVIATIONS.has(word))) {
    errors.push(`${filePath}: file name uses an abbreviation; use full words`);
  }
}

function checkContents(filePath, errors, warnings) {
  if (!CODE_EXTENSIONS.has(path.posix.extname(filePath))) {
    return;
  }
  const text = readFileSync(filePath, "utf8");
  const lines = countCodeLines(text);
  if (lines > MAX_LINES) {
    errors.push(`${filePath}: ${lines} code lines, limit ${MAX_LINES}`);
  } else if (lines > WARN_LINES) {
    warnings.push(`${filePath}: ${lines} code lines, consider splitting before ${MAX_LINES}`);
  }
  text.split("\n").forEach((line, index) => {
    if (TICKETLESS_TODO.test(line) && !filePath.endsWith("check-conventions.mjs")) {
      errors.push(`${filePath}:${index + 1}: TODO or FIXME needs a ticket id, like TODO(CT-12)`);
    }
  });
}

const errors = [];
const warnings = [];
for (const filePath of listFiles()) {
  checkDirectories(filePath, errors);
  checkFileName(filePath, errors);
  checkContents(filePath, errors, warnings);
}
for (const warning of warnings) {
  console.warn(`warning  ${warning}`);
}
for (const error of errors) {
  console.error(`error    ${error}`);
}
console.log(`check-conventions: ${errors.length} errors, ${warnings.length} warnings`);
process.exitCode = errors.length > 0 ? 1 : 0;
