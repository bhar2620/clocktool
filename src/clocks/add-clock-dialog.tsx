import { useMemo, useState } from "react";
import { commands } from "../commands/clocktool";
import { Button } from "../components/button";
import { Dialog } from "../components/dialog";
import type { RunCommand } from "../state/use-app-state";
import { clockTime, localZone, offsetLabel } from "../time/format-clock";
import { searchCities, type City } from "./city-search";

interface AddClockDialogProperties {
  hour12: boolean;
  run: RunCommand;
  onClose: () => void;
}

export function AddClockDialog({ hour12, run, onClose }: AddClockDialogProperties) {
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const results = useMemo(() => searchCities(query), [query]);
  const now = new Date();
  const here = localZone();

  async function choose(city: City) {
    const outcome = await run(() => commands.addClock(city.zone, city.name));
    if (outcome === "") {
      onClose();
    } else {
      setError(outcome);
    }
  }

  return (
    <Dialog title="Add clock" onClose={onClose}>
      <input
        name="city-search"
        autoComplete="off"
        spellCheck={false}
        aria-label="Search for a city"
        className="box-border h-10 w-full rounded-md border border-line px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
        placeholder="Search for a city"
        value={query}
        autoFocus
        onChange={(event) => setQuery(event.target.value)}
      />
      <ul aria-label="Cities" className="mt-3 max-h-80 overflow-y-auto">
        {results.map((city) => {
          const time = clockTime(city.zone, now, hour12);
          return (
            <li key={`${city.name}-${city.country}-${city.population}`}>
              <button
                type="button"
                data-city={city.name}
                className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-md px-3 py-2 text-left hover:bg-soft focus-visible:bg-soft focus-visible:outline-none"
                onClick={() => void choose(city)}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{city.name}</span>
                  <span className="block truncate text-xs text-muted">
                    {city.country} · {offsetLabel(city.zone, here, now)}
                  </span>
                </span>
                <span className="text-right text-sm tabular-nums text-muted">
                  {time.time} {time.period}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {query.trim() !== "" && results.length === 0 ? (
        <p className="mt-3 text-sm text-muted">No city found. Try another spelling or a nearby larger city.</p>
      ) : null}
      {error === "" ? null : <p className="mt-3 text-sm text-danger">{error}</p>}
      <p className="mt-4 text-xs text-muted">City data from GeoNames, CC BY 4.0.</p>
      <div className="mt-4 flex justify-end">
        <Button variant="quiet" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </Dialog>
  );
}
