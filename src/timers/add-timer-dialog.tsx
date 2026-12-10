import { useState, type FormEvent } from "react";
import { commands } from "../commands/clocktool";
import { Button } from "../components/button";
import { Dialog } from "../components/dialog";
import type { RunCommand } from "../state/use-app-state";
import { checkTimerForm, type TimerFormInput } from "./timer-display";

interface AddTimerDialogProperties {
  run: RunCommand;
  onClose: () => void;
}

const inputClass =
  "box-border h-10 w-full rounded-md border border-line px-3 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20";

const durationParts = [
  { key: "hours", label: "Hours", placeholder: "0" },
  { key: "minutes", label: "Minutes", placeholder: "5" },
  { key: "seconds", label: "Seconds", placeholder: "0" },
] as const;

export function AddTimerDialog({ run, onClose }: AddTimerDialogProperties) {
  const [form, setForm] = useState<TimerFormInput>({ name: "", hours: "", minutes: "", seconds: "" });
  const [errors, setErrors] = useState({ name: "", duration: "", core: "" });

  async function submit(event: FormEvent) {
    event.preventDefault();
    const check = checkTimerForm(form);
    setErrors({ name: check.nameError, duration: check.durationError, core: "" });
    if (check.nameError !== "" || check.durationError !== "") {
      return;
    }
    const error = await run(() => commands.createTimer(check.name, check.durationMilliseconds));
    if (error === "") {
      onClose();
    } else {
      setErrors({ name: "", duration: "", core: error });
    }
  }

  return (
    <Dialog title="Add timer" onClose={onClose}>
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Name
          <input
            name="timer-name"
            autoComplete="off"
            className={inputClass}
            value={form.name}
            maxLength={60}
            placeholder="Tea"
            autoFocus
            onChange={(event) => setForm({ ...form, name: event.target.value })}
          />
          {errors.name === "" ? null : <span className="font-normal text-danger">{errors.name}</span>}
        </label>
        <fieldset className="flex flex-col gap-1.5">
          <legend className="mb-1.5 text-sm font-medium">Duration</legend>
          <div className="grid grid-cols-3 gap-2">
            {durationParts.map((part) => (
              <label key={part.key} className="flex flex-col gap-1 text-xs text-muted">
                <input
                  name={`timer-${part.key}`}
                  autoComplete="off"
                  inputMode="numeric"
                  className={`${inputClass} text-right tabular-nums`}
                  value={form[part.key]}
                  placeholder={part.placeholder}
                  onChange={(event) => setForm({ ...form, [part.key]: event.target.value })}
                />
                {part.label}
              </label>
            ))}
          </div>
          {errors.duration === "" ? null : <span className="text-sm text-danger">{errors.duration}</span>}
        </fieldset>
        {errors.core === "" ? null : <p className="text-sm text-danger">{errors.core}</p>}
        <div className="mt-2 flex justify-end gap-2">
          <Button variant="quiet" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">Add timer</Button>
        </div>
      </form>
    </Dialog>
  );
}
