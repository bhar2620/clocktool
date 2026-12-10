import rows from "./cities.json";

export interface City {
  name: string;
  asciiName: string;
  country: string;
  zone: string;
  population: number;
}

interface IndexedCity {
  city: City;
  nameKey: string;
  asciiKey: string;
}

const RESULT_LIMIT = 8;

export function normalizeText(text: string): string {
  return text.normalize("NFD").replaceAll(/\p{Diacritic}/gu, "").toLowerCase().trim();
}

function toCity(row: (string | number)[]): City | undefined {
  const [name, asciiName, country, zone, population] = row;
  const isWellFormed =
    typeof name === "string" &&
    typeof asciiName === "string" &&
    typeof country === "string" &&
    typeof zone === "string" &&
    typeof population === "number";
  return isWellFormed ? { name, asciiName, country, zone, population } : undefined;
}

// Rows come largest city first, so every match bucket stays ranked by population.
const index: IndexedCity[] = rows.flatMap((row) => {
  const city = toCity(row);
  return city ? [{ city, nameKey: normalizeText(city.name), asciiKey: normalizeText(city.asciiName) }] : [];
});

function matchRank(entry: IndexedCity, query: string): number {
  const keys = [entry.nameKey, entry.asciiKey];
  if (keys.includes(query)) {
    return 0;
  }
  if (keys.some((key) => key.startsWith(query))) {
    return 1;
  }
  if (keys.some((key) => ` ${key}`.includes(` ${query}`))) {
    return 2;
  }
  return -1;
}

/** Exact names first, then names starting with the query, then later words; each by population. */
export function searchCities(query: string): City[] {
  const normalized = normalizeText(query);
  if (normalized === "") {
    return [];
  }
  const buckets: City[][] = [[], [], []];
  for (const entry of index) {
    const rank = matchRank(entry, normalized);
    if (rank >= 0) {
      buckets[rank]?.push(entry.city);
    }
  }
  return buckets.flat().slice(0, RESULT_LIMIT);
}
