import { useEffect, useState } from "react";
import { ClockSection } from "./clocks/clock-section";
import { onShowAbout } from "./commands/clocktool";
import { AboutDialog } from "./components/about-dialog";
import { AppFooter } from "./components/app-footer";
import { SectionPanel } from "./components/section-panel";
import { SectionTabs, type SectionName } from "./components/section-tabs";
import { useAppState } from "./state/use-app-state";
import { useAppVersion } from "./state/use-app-version";
import { TimerSection } from "./timers/timer-section";
import "./app.css";

export function App() {
  const [activeSection, setActiveSection] = useState<SectionName>("timers");
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [error, setError] = useState("");
  const { view, run } = useAppState();
  const version = useAppVersion();

  useEffect(() => {
    const unlisten = onShowAbout(() => setIsAboutOpen(true));
    return () => {
      unlisten.then((stop) => stop()).catch((failure: unknown) => console.error("could not stop listening", failure));
    };
  }, []);

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between px-6 pt-5 pb-3">
        <h1 className="text-xl font-semibold tracking-tight">ClockTool</h1>
        <button type="button" className="text-sm text-muted hover:text-ink" onClick={() => setIsAboutOpen(true)}>
          About
        </button>
      </header>

      <SectionTabs active={activeSection} onSelect={setActiveSection} />

      {error === "" ? null : (
        <p role="alert" className="mx-6 mt-3 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}

      <main className="grid min-h-0 flex-1 grid-cols-1 wide:grid-cols-2 wide:divide-x wide:divide-line">
        <SectionPanel title="Timers" isVisibleWhenNarrow={activeSection === "timers"}>
          {view ? <TimerSection timers={view.timers} ringing={view.ringing} hour12={view.hour12} run={run} onError={setError} /> : null}
        </SectionPanel>
        <SectionPanel title="World clocks" isVisibleWhenNarrow={activeSection === "clocks"}>
          {view ? <ClockSection clocks={view.clocks} hour12={view.hour12} run={run} onError={setError} /> : null}
        </SectionPanel>
      </main>

      <AppFooter version={version} />
      {isAboutOpen ? <AboutDialog version={version} onClose={() => setIsAboutOpen(false)} /> : null}
    </div>
  );
}
