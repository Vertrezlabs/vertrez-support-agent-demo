import { Bot, ExternalLink } from 'lucide-react';

export function TopBar() {
  return (
    <header className="flex h-14 items-center justify-between border-b border-subtle bg-base/80 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-subtle bg-elevated">
          <Bot className="h-4 w-4 text-primary" />
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-semibold tracking-tight text-primary">
            Vertrez Support Triage
          </span>
          <span className="text-[11px] text-muted">
            Agentic ticket triage — demo
          </span>
        </div>
      </div>
      <a
        href="https://vertrez.dev"
        target="_blank"
        rel="noreferrer"
        className="btn-ghost text-xs"
      >
        vertrez.dev
        <ExternalLink className="h-3 w-3" />
      </a>
    </header>
  );
}
