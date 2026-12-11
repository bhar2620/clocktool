// Typed wrappers for every Rust command and event. Components never call invoke directly.
import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";

export type TimerState =
  | { kind: "idle" }
  | { kind: "running"; endsAt: number }
  | { kind: "paused"; remainingMilliseconds: number }
  | { kind: "done"; finishedAt: number };

export interface Timer {
  id: string;
  name: string;
  durationMilliseconds: number;
  state: TimerState;
}

export interface Clock {
  id: string;
  zone: string;
  label: string;
}

export interface StateView {
  timers: Timer[];
  clocks: Clock[];
  hour12: boolean;
  /** Ids of finished timers whose chime is still repeating (ADR 0026). */
  ringing: string[];
}

export const commands = {
  getState: () => invoke<StateView>("get_state"),
  createTimer: (name: string, durationMilliseconds: number) =>
    invoke<StateView>("create_timer", { name, durationMilliseconds }),
  startQuickTimer: (durationMilliseconds: number) => invoke<StateView>("start_quick_timer", { durationMilliseconds }),
  /** Stop one timer's ringing, or every timer's when no id is given. */
  stopRinging: (id?: string) => invoke<StateView>("stop_ringing", { id: id ?? null }),
  deleteTimer: (id: string) => invoke<StateView>("delete_timer", { id }),
  startTimer: (id: string) => invoke<StateView>("start_timer", { id }),
  pauseTimer: (id: string) => invoke<StateView>("pause_timer", { id }),
  resetTimer: (id: string) => invoke<StateView>("reset_timer", { id }),
  addClock: (zone: string, label: string) => invoke<StateView>("add_clock", { zone, label }),
  removeClock: (id: string) => invoke<StateView>("remove_clock", { id }),
  restoreClock: (clock: Clock, index: number) => invoke<StateView>("restore_clock", { clock, index }),
};

export function onStateChanged(handler: (view: StateView) => void): Promise<UnlistenFn> {
  return listen<StateView>("state-changed", (event) => handler(event.payload));
}

export function onShowAbout(handler: () => void): Promise<UnlistenFn> {
  return listen("show-about", () => handler());
}

export function errorText(error: unknown): string {
  return typeof error === "string" ? error : "Something went wrong. Try again.";
}
