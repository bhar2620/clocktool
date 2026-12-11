import { commands, type Timer } from "../commands/clocktool";
import { Button } from "../components/button";
import { IconButton } from "../components/icon-button";
import type { RunCommand } from "../state/use-app-state";
import { describeTimer, type DisplayOptions, type TimerAction } from "./timer-display";

interface TimerRowProperties {
  timer: Timer;
  display: DisplayOptions;
  isRinging: boolean;
  run: RunCommand;
  onDelete: (timer: Timer) => void;
}

function actionCommand(action: TimerAction | "Stop", id: string) {
  if (action === "Stop") {
    return () => commands.stopRinging(id);
  }
  return action === "Pause" ? () => commands.pauseTimer(id) : () => commands.startTimer(id);
}

// Fixed columns: name, right-aligned time, then a 100 px action and two 40 px icon slots.
export function TimerRow({ timer, display, isRinging, run, onDelete }: TimerRowProperties) {
  const view = describeTimer(timer, display);
  // A ringing timer's action slot stops the chime; it keeps the same width (ADR 0026).
  const action = isRinging ? "Stop" : view.action;
  const isQuiet = action === "Pause";

  return (
    <li
      data-timer={timer.name}
      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b border-line py-3 last:border-b-0 min-[520px]:grid-cols-[minmax(0,1fr)_auto_auto]"
    >
      <span className="truncate text-[15px] font-medium" title={timer.name}>
        {timer.name}
      </span>
      <span
        data-role="timer-time"
        className={`text-right tabular-nums ${view.isDone ? "text-sm font-medium text-done" : "text-2xl font-light tracking-tight"}`}
      >
        {view.text}
      </span>
      <div className="col-span-2 grid grid-cols-[100px_40px_40px] justify-end gap-2 min-[520px]:col-span-1">
        <Button
          variant={isQuiet ? "quiet" : "primary"}
          className="w-[100px] px-0"
          onClick={() => void run(actionCommand(action, timer.id))}
        >
          {action}
        </Button>
        {view.canReset ? (
          <IconButton icon="reset" label={`Reset ${timer.name}`} onClick={() => void run(() => commands.resetTimer(timer.id))} />
        ) : (
          <span aria-hidden="true" />
        )}
        <IconButton icon="remove" label={`Delete ${timer.name}`} onClick={() => onDelete(timer)} />
      </div>
    </li>
  );
}
