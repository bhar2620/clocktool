import { Button } from "./button";

interface EmptyStateProperties {
  title: string;
  hint: string;
  actionLabel: string;
}

export function EmptyState({ title, hint, actionLabel }: EmptyStateProperties) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-line px-6 py-12 text-center">
      <p className="text-base font-medium">{title}</p>
      <p className="max-w-64 text-sm text-muted">{hint}</p>
      <Button className="mt-3">{actionLabel}</Button>
    </div>
  );
}
