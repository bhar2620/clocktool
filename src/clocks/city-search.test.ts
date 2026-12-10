import { describe, expect, it } from "vitest";
import { searchCities } from "./city-search";

describe("searchCities", () => {
  it("returns nothing for a blank query", () => {
    expect(searchCities("  ")).toEqual([]);
  });

  it("ranks cities whose name starts with the query by population", () => {
    const results = searchCities("sant");
    expect(results.length).toBe(8);
    expect(results.every((city) => city.asciiName.toLowerCase().startsWith("san"))).toBe(true);
    const populations = results.map((city) => city.population);
    expect(populations).toEqual(populations.toSorted((first, second) => second - first));
  });

  it("finds San Francisco when typed in full", () => {
    const [first] = searchCities("san francisco");
    expect(first?.name).toBe("San Francisco");
    expect(first?.zone).toBe("America/Los_Angeles");
  });

  it("ignores accents in both directions", () => {
    expect(searchCities("sao paulo")[0]?.name).toBe("São Paulo");
    expect(searchCities("são")[0]?.asciiName).toBe("Sao Paulo");
  });

  it("puts an exact name first and includes later words", () => {
    expect(searchCities("london")[0]?.country).toBe("United Kingdom");
    expect(searchCities("york").some((city) => city.name.includes("New York"))).toBe(true);
  });

  it("returns none when nothing matches", () => {
    expect(searchCities("zzq")).toEqual([]);
  });
});
