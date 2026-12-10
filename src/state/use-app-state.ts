import { useCallback, useEffect, useState } from "react";
import { commands, errorText, onStateChanged, type StateView } from "../commands/clocktool";

export type RunCommand = (action: () => Promise<StateView>) => Promise<string>;

/**
 * The Rust core's state, kept current by its state-changed event. `run` applies a
 * command and returns its error text, or an empty string when it worked.
 */
export function useAppState(): { view: StateView | undefined; run: RunCommand } {
  const [view, setView] = useState<StateView>();

  useEffect(() => {
    let isActive = true;
    const unlisten = onStateChanged((next) => setView(next));
    commands
      .getState()
      .then((initial) => {
        if (isActive) {
          setView(initial);
        }
      })
      .catch((error: unknown) => console.error("could not load ClockTool's state", error));
    return () => {
      isActive = false;
      unlisten.then((stop) => stop()).catch((error: unknown) => console.error("could not stop listening", error));
    };
  }, []);

  const run = useCallback<RunCommand>(async (action) => {
    try {
      setView(await action());
      return "";
    } catch (error: unknown) {
      return errorText(error);
    }
  }, []);

  return { view, run };
}
