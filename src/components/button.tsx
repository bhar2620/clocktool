import type { ButtonHTMLAttributes } from "react";

type ButtonVariant = "primary" | "quiet";

interface ButtonProperties extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-accent text-white hover:bg-accent-strong",
  quiet: "bg-quiet text-ink hover:bg-line",
};

// Every button is filled and border-box so buttons in the same slot match exactly.
export function Button({ variant = "primary", className = "", type = "button", ...rest }: ButtonProperties) {
  return (
    <button
      type={type}
      className={`box-border h-9 rounded-md px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${variantClasses[variant]} ${className}`}
      {...rest}
    />
  );
}
