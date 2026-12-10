interface AppFooterProperties {
  version: string;
}

export function AppFooter({ version }: AppFooterProperties) {
  return (
    <footer className="flex items-center justify-between border-t border-line px-6 py-3 text-xs text-muted">
      <span>A Product of Antarya Technologies</span>
      {version === "" ? null : <span>v{version}</span>}
    </footer>
  );
}
