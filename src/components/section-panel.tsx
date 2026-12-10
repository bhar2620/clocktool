import type { ReactNode } from "react";

interface SectionPanelProperties {
  title: string;
  isVisibleWhenNarrow: boolean;
  children: ReactNode;
}

// Always shown in the wide two-column layout; below it, only the selected tab's panel shows.
export function SectionPanel({ title, isVisibleWhenNarrow, children }: SectionPanelProperties) {
  return (
    <section
      role="tabpanel"
      aria-label={title}
      className={`${isVisibleWhenNarrow ? "flex" : "hidden"} min-h-0 flex-col gap-4 overflow-y-auto px-6 py-5 wide:flex`}
    >
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}
