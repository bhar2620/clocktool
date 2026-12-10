export type SectionName = "timers" | "clocks";

interface SectionTabsProperties {
  active: SectionName;
  onSelect: (section: SectionName) => void;
}

const tabs: { section: SectionName; label: string }[] = [
  { section: "timers", label: "Timers" },
  { section: "clocks", label: "Clocks" },
];

// Shown only below the wide breakpoint, where the two sections stack into tabs.
export function SectionTabs({ active, onSelect }: SectionTabsProperties) {
  return (
    <div role="tablist" aria-label="Sections" className="flex gap-1 border-b border-line px-4 wide:hidden">
      {tabs.map(({ section, label }) => {
        const isActive = section === active;
        return (
          <button
            key={section}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(section)}
            className={`-mb-px border-b-2 px-3 py-2.5 text-sm font-medium ${isActive ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
