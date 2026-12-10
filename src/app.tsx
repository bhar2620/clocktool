import { useState } from "react";
import { AppFooter } from "./components/app-footer";
import { EmptyState } from "./components/empty-state";
import { SectionPanel } from "./components/section-panel";
import { SectionTabs, type SectionName } from "./components/section-tabs";
import "./app.css";

export function App() {
  const [activeSection, setActiveSection] = useState<SectionName>("timers");

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center px-6 pt-5 pb-3">
        <h1 className="text-xl font-semibold tracking-tight">ClockTool</h1>
      </header>

      <SectionTabs active={activeSection} onSelect={setActiveSection} />

      <main className="grid min-h-0 flex-1 grid-cols-1 wide:grid-cols-2 wide:divide-x wide:divide-line">
        <SectionPanel title="Timers" isVisibleWhenNarrow={activeSection === "timers"}>
          <EmptyState
            title="No timers yet"
            hint="Add a named timer. It alerts you even when ClockTool is hidden in the tray."
            actionLabel="Add timer"
          />
        </SectionPanel>
        <SectionPanel title="World clocks" isVisibleWhenNarrow={activeSection === "clocks"}>
          <EmptyState
            title="No world clocks"
            hint="Add a city to see its local time next to yours."
            actionLabel="Add clock"
          />
        </SectionPanel>
      </main>

      <AppFooter />
    </div>
  );
}
