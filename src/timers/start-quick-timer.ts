import { commands, type StateView } from "../commands/clocktool";
import type { RunCommand } from "../state/use-app-state";
import { parseQuickDuration } from "./parse-quick-duration";

/**
 * Read what was typed and start a quick timer from it (ADR 0025). Returns the error text,
 * or an empty string when the timer started.
 */
export async function startQuickTimer(run: RunCommand, text: string, onStarted?: (view: StateView) => void): Promise<string> {
  const parsed = parseQuickDuration(text);
  if (parsed.error !== "") {
    return parsed.error;
  }
  return run(async () => {
    const view = await commands.startQuickTimer(parsed.durationMilliseconds);
    onStarted?.(view);
    return view;
  });
}
