import { useEffect, useState } from "react";
import { getVersion } from "@tauri-apps/api/app";

export function AppFooter() {
  const [version, setVersion] = useState("");

  useEffect(() => {
    getVersion()
      .then(setVersion)
      .catch((error: unknown) => console.error("could not read the app version", error));
  }, []);

  return (
    <footer className="flex items-center justify-between border-t border-line px-6 py-3 text-xs text-muted">
      <span>A Product of Antarya Technologies</span>
      {version === "" ? null : <span>v{version}</span>}
    </footer>
  );
}
