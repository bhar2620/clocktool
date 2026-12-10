import { Button } from "./button";
import { Dialog } from "./dialog";

interface ConfirmDialogProperties {
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel }: ConfirmDialogProperties) {
  return (
    <Dialog title={title} onClose={onCancel} width="max-w-sm">
      <p className="mb-6 text-sm text-muted">{message}</p>
      <div className="flex justify-end gap-2">
        <Button variant="quiet" onClick={onCancel} autoFocus>
          Keep
        </Button>
        <Button className="bg-danger hover:bg-danger/90" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
