import { getCurrentWindow } from "@tauri-apps/api/window";
import { useEffect, useRef, useState, type FormEvent, type MouseEvent } from "react";
import { commands, type Timer } from "../commands/clocktool";
import { useAppState } from "../state/use-app-state";
import { formatDuration } from "../time/format-duration";
import { useNow } from "../time/use-now";
import { startQuickTimer } from "../timers/start-quick-timer";
import { AlarmClock, ClockHands } from "./alarm-clock";
import { pickWidgetTimer, remainingFraction } from "./pick-widget-timer";
import "../app.css";

const DRAG_THRESHOLD_PIXELS = 3;
const LONG_COUNTDOWN_CHARACTERS = 5;

function reportFailure(failure: unknown) {
  console.error("quick timer widget window action failed", failure);
}

function tooltip(error: string, isRinging: boolean): string {
  if (isRinging) {
    return "Click to stop the alarm.";
  }
  return error === "" ? "Click to set a timer. Drag to move. Right-click to hide." : error;
}

function FaceTime({ timer, now }: { timer: Timer; now: number }) {
  if (timer.state.kind === "done") {
    return <span className="relative text-[13px] font-semibold text-done">Done</span>;
  }
  const text = formatDuration(remainingFraction(timer, now) * timer.durationMilliseconds);
  const size = text.length > LONG_COUNTDOWN_CHARACTERS ? "text-[11px]" : "text-[14px]";
  return (
    <span data-role="widget-time" className={`relative font-semibold tabular-nums ${size}`}>
      {text}
    </span>
  );
}

interface FaceInputProperties {
  error: string;
  onSubmit: (text: string) => void;
  onCancel: () => void;
}

function FaceInput({ error, onSubmit, onCancel }: FaceInputProperties) {
  const [text, setText] = useState("");
  function submit(event: FormEvent) {
    event.preventDefault();
    onSubmit(text);
    setText("");
  }
  return (
    <form noValidate onSubmit={submit} className="relative">
      <input
        name="quick-timer"
        aria-label="Quick timer"
        autoComplete="off"
        autoFocus
        value={text}
        placeholder={error === "" ? "5m" : "5m?"}
        className={`w-[48px] bg-transparent text-center text-[13px] font-medium tabular-nums outline-none ${error === "" ? "placeholder:text-muted" : "placeholder:text-danger"}`}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            onCancel();
          }
        }}
      />
    </form>
  );
}

// The floating alarm clock (ADR 0025). Click to type a time, Enter to start, drag to move,
// right-click to hide. It only draws; the Rust core fires every alert.
export function WidgetApp() {
  const { view, run } = useAppState();
  const now = useNow();
  const [lastStartedId, setLastStartedId] = useState<string>();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState("");
  const press = useRef<{ x: number; y: number; didDrag: boolean }>(undefined);

  useEffect(() => {
    document.documentElement.classList.add("widget");
    const close = () => setIsOpen(false);
    window.addEventListener("blur", close);
    return () => window.removeEventListener("blur", close);
  }, []);

  const timer = view ? pickWidgetTimer(view.timers, lastStartedId, view.ringing) : undefined;
  const isRinging = (view?.ringing.length ?? 0) > 0;
  const isDone = timer?.state.kind === "done";

  function onMouseMove(event: MouseEvent) {
    const start = press.current;
    if (!start || start.didDrag || isOpen || event.buttons !== 1) {
      return;
    }
    if (Math.hypot(event.screenX - start.x, event.screenY - start.y) > DRAG_THRESHOLD_PIXELS) {
      start.didDrag = true;
      getCurrentWindow().startDragging().catch(reportFailure);
    }
  }

  function onClick() {
    if (press.current?.didDrag) {
      return;
    }
    if (isRinging) {
      // One click silences every ringing timer (ADR 0026).
      setLastStartedId(undefined);
      void run(() => commands.stopRinging());
      return;
    }
    if (isDone) {
      setLastStartedId(undefined);
      return;
    }
    setIsOpen(true);
  }

  async function submit(text: string) {
    const failure = await startQuickTimer(run, text, (next) => setLastStartedId(next.timers.at(-1)?.id));
    setError(failure);
    if (failure === "") {
      setIsOpen(false);
    }
  }

  function face() {
    if (isOpen) {
      return <FaceInput error={error} onSubmit={(text) => void submit(text)} onCancel={() => setIsOpen(false)} />;
    }
    return timer ? <FaceTime timer={timer} now={now} /> : <ClockHands />;
  }

  return (
    <div
      title={tooltip(error, isRinging)}
      className="select-none"
      onMouseDown={(event) => (press.current = { x: event.screenX, y: event.screenY, didDrag: false })}
      onMouseMove={onMouseMove}
      onClick={onClick}
      onContextMenu={(event) => {
        event.preventDefault();
        getCurrentWindow().hide().catch(reportFailure);
      }}
    >
      <AlarmClock fraction={timer ? remainingFraction(timer, now) : undefined} isRinging={isRinging}>
        {face()}
      </AlarmClock>
    </div>
  );
}
