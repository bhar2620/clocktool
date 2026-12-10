import { useEffect, useId, type ReactNode } from "react";

interface DialogProperties {
  title: string;
  onClose: () => void;
  children: ReactNode;
  width?: string;
}

/** An in-app modal; ClockTool never uses browser dialogs. Escape or the backdrop closes it. */
export function Dialog({ title, onClose, children, width = "max-w-md" }: DialogProperties) {
  const titleId = useId();

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-20 flex items-center justify-center bg-ink/25 p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full ${width} rounded-xl bg-white p-6 shadow-xl`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id={titleId} className="mb-4 text-lg font-semibold tracking-tight">
          {title}
        </h2>
        {children}
      </div>
    </div>
  );
}
