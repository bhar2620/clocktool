import type { ButtonHTMLAttributes } from "react";

type IconName = "reset" | "remove";

interface IconButtonProperties extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconName;
  label: string;
}

const paths: Record<IconName, string> = {
  reset: "M4 10a6 6 0 1 0 1.8-4.3M4 4v3.5h3.5",
  remove: "M6 6l8 8M14 6l-8 8",
};

/** A 40 px square grey button, so every row's slots line up (CLAUDE.md UI rules). */
export function IconButton({ icon, label, className = "", ...rest }: IconButtonProperties) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`box-border flex h-9 w-10 items-center justify-center rounded-md bg-quiet text-ink hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${className}`}
      {...rest}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={paths[icon]} />
      </svg>
    </button>
  );
}
