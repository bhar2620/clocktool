import { Button } from "./button";
import { Dialog } from "./dialog";

interface AboutDialogProperties {
  version: string;
  onClose: () => void;
}

export function AboutDialog({ version, onClose }: AboutDialogProperties) {
  return (
    <Dialog title="About ClockTool" onClose={onClose} width="max-w-sm">
      <div className="flex flex-col gap-1 text-sm">
        <p className="font-medium">ClockTool {version === "" ? "" : `v${version}`}</p>
        <p className="text-muted">Named timers and world clocks for Windows.</p>
        <p className="mt-3">A Product of Antarya Technologies</p>
        <p className="text-xs text-muted">City data from GeoNames, CC BY 4.0.</p>
      </div>
      <div className="mt-6 flex justify-end">
        <Button onClick={onClose} autoFocus>
          Close
        </Button>
      </div>
    </Dialog>
  );
}
