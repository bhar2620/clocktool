import { useState, type FormEvent } from "react";
import type { RunCommand } from "../state/use-app-state";
import { QUICK_DURATION_HINT } from "./parse-quick-duration";
import { startQuickTimer } from "./start-quick-timer";

interface QuickTimerBoxProperties {
  run: RunCommand;
}

// One field, no Start button: pressing Enter starts a timer named "Quick timer" (ADR 0025).
export function QuickTimerBox({ run }: QuickTimerBoxProperties) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    const failure = await startQuickTimer(run, text);
    setError(failure);
    if (failure === "") {
      setText("");
    }
  }

  return (
    <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-1.5">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Quick timer
        <input
          name="quick-timer"
          autoComplete="off"
          className="box-border h-10 w-full rounded-md border border-line px-3 text-sm tabular-nums outline-none focus:border-accent focus:ring-2 focus:ring-accent/20"
          value={text}
          placeholder="5m, 90s, 10:00, then Enter"
          title={QUICK_DURATION_HINT}
          onChange={(event) => {
            setText(event.target.value);
            setError("");
          }}
        />
      </label>
      {error === "" ? null : (
        <span role="alert" className="text-sm text-danger">
          {error}
        </span>
      )}
    </form>
  );
}
