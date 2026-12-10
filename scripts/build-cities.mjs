// Builds src/clocks/cities.json from GeoNames (ADR 0018): cities of 100,000 people or more,
// each with its country and IANA zone. City data from GeoNames, CC BY 4.0.
// Downloads go to tmp/geonames, which git ignores. Rows are compact arrays:
// [name, ascii name, country, zone, population], largest first.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const minimumPopulation = 100_000;
const here = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(here, "..");
const downloads = path.join(projectRoot, "tmp", "geonames");
const output = path.join(projectRoot, "src", "clocks", "cities.json");

async function download(url, target) {
  if (fs.existsSync(target)) {
    return;
  }
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`download failed for ${url}: ${response.status}`);
  }
  fs.writeFileSync(target, Buffer.from(await response.arrayBuffer()));
}

function readCountries(file) {
  const countries = new Map();
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    if (line.startsWith("#") || line.trim() === "") {
      continue;
    }
    const columns = line.split("\t");
    countries.set(columns[0], columns[4]);
  }
  return countries;
}

function readCities(file, countries) {
  const rows = [];
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const columns = line.split("\t");
    const population = Number(columns[14]);
    const zone = columns[17];
    if (columns.length < 18 || population < minimumPopulation || !zone) {
      continue;
    }
    rows.push([columns[1], columns[2], countries.get(columns[8]) ?? columns[8], zone, population]);
  }
  return rows.toSorted((first, second) => second[4] - first[4]);
}

fs.mkdirSync(downloads, { recursive: true });
const archive = path.join(downloads, "cities15000.zip");
const countryFile = path.join(downloads, "countryInfo.txt");
await download("https://download.geonames.org/export/dump/cities15000.zip", archive);
await download("https://download.geonames.org/export/dump/countryInfo.txt", countryFile);
// Windows ships bsdtar, which reads zip files; a GNU tar earlier on PATH cannot.
const tar = process.platform === "win32" ? path.join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe") : "tar";
execFileSync(tar, ["-xf", "cities15000.zip"], { cwd: downloads });

const rows = readCities(path.join(downloads, "cities15000.txt"), readCountries(countryFile));
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, `${JSON.stringify(rows)}\n`);
console.warn(`wrote ${rows.length} cities to ${output} (${fs.statSync(output).size} bytes)`);
