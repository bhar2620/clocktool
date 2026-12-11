import { useState } from "react";
import { commands, type Timer } from "../commands/clocktool";
import { Button } from "../components/button";
import { ConfirmDialog } from "../components/confirm-dialog";
import { EmptyState } from "../components/empty-state";
import type { RunCommand } from "../state/use-app-state";
import { localZone } from "../time/format-clock";
import { useNow } from "../time/use-now";
import { AddTimerDialog } from "./add-timer-dialog";
import { QuickTimerBox } from "./quick-timer-box";
import { TimerRow } from "./timer-row";

interface TimerSectionProperties {
  timers: Timer[];
  ringing: string[];
  hour12: boolean;
  run: RunCommand;
  onError: (message: string) => void;
}

export function TimerSection({ timers, ringing, hour12, run, onError }: TimerSectionProperties) {
  const now = useNow();
  const [isAdding, setIsAdding] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Timer>();
  const display = { now, hour12, zone: localZone() };

  async function confirmDelete(timer: Timer) {
    setPendingDelete(undefined);
    onError(await run(() => commands.deleteTimer(timer.id)));
  }

  const runReporting: RunCommand = async (action) => {
    const error = await run(action);
    onError(error);
    return error;
  };

  return (
    <>
      <QuickTimerBox run={run} />
      {timers.length === 0 ? (
        <EmptyState
          title="No timers yet"
          hint="Add a named timer. It alerts you even when ClockTool is hidden in the tray."
          actionLabel="Add timer"
          onAction={() => setIsAdding(true)}
        />
      ) : (
        <>
          <ul aria-label="Timers">
            {timers.map((timer) => (
              <TimerRow
                key={timer.id}
                timer={timer}
                display={display}
                isRinging={ringing.includes(timer.id)}
                run={runReporting} onDelete={setPendingDelete} />
            ))}
          </ul>
          <div>
            <Button variant="quiet" onClick={() => setIsAdding(true)}>
              Add timer
            </Button>
          </div>
        </>
      )}
      {isAdding ? <AddTimerDialog run={run} onClose={() => setIsAdding(false)} /> : null}
      {pendingDelete ? (
        <ConfirmDialog
          title={`Delete ${pendingDelete.name}?`}
          message="This timer will be removed. This cannot be undone."
          confirmLabel="Delete"
          onConfirm={() => void confirmDelete(pendingDelete)}
          onCancel={() => setPendingDelete(undefined)}
        />
      ) : null}
    </>
  );
}
