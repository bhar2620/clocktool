import { useEffect, useState } from "react";
import { commands, type Clock } from "../commands/clocktool";
import { Button } from "../components/button";
import { EmptyState } from "../components/empty-state";
import type { RunCommand } from "../state/use-app-state";
import { localZone } from "../time/format-clock";
import { useNow } from "../time/use-now";
import { AddClockDialog } from "./add-clock-dialog";
import { ClockRow } from "./clock-row";
import { YourTime } from "./your-time";

interface ClockSectionProperties {
  clocks: Clock[];
  hour12: boolean;
  run: RunCommand;
  onError: (message: string) => void;
}

interface Removed {
  clock: Clock;
  index: number;
}

const UNDO_MILLISECONDS = 5000;

export function ClockSection({ clocks, hour12, run, onError }: ClockSectionProperties) {
  const now = new Date(useNow());
  const here = localZone();
  const [isAdding, setIsAdding] = useState(false);
  const [removed, setRemoved] = useState<Removed>();

  useEffect(() => {
    if (!removed) {
      return;
    }
    const timeout = window.setTimeout(() => setRemoved(undefined), UNDO_MILLISECONDS);
    return () => window.clearTimeout(timeout);
  }, [removed]);

  async function remove(clock: Clock) {
    const index = clocks.findIndex((existing) => existing.id === clock.id);
    const error = await run(() => commands.removeClock(clock.id));
    onError(error);
    if (error === "") {
      setRemoved({ clock, index });
    }
  }

  async function undo(item: Removed) {
    setRemoved(undefined);
    onError(await run(() => commands.restoreClock(item.clock, item.index)));
  }

  return (
    <>
      <YourTime now={now} here={here} hour12={hour12} />
      {clocks.length === 0 ? (
        <EmptyState
          title="No world clocks"
          hint="Add a city to see its local time next to yours."
          actionLabel="Add clock"
          onAction={() => setIsAdding(true)}
        />
      ) : (
        <>
          <ul aria-label="World clocks">
            {clocks.map((clock) => (
              <ClockRow key={clock.id} clock={clock} now={now} here={here} hour12={hour12} onRemove={(item) => void remove(item)} />
            ))}
          </ul>
          <div>
            <Button variant="quiet" onClick={() => setIsAdding(true)}>
              Add clock
            </Button>
          </div>
        </>
      )}
      {removed ? (
        <div role="status" className="fixed bottom-14 left-1/2 z-10 flex -translate-x-1/2 items-center gap-4 rounded-lg bg-ink px-4 py-2.5 text-sm text-white shadow-lg">
          <span>Removed {removed.clock.label}</span>
          <button type="button" className="font-semibold text-white underline-offset-2 hover:underline" onClick={() => void undo(removed)}>
            Undo
          </button>
        </div>
      ) : null}
      {isAdding ? <AddClockDialog hour12={hour12} run={run} onClose={() => setIsAdding(false)} /> : null}
    </>
  );
}
