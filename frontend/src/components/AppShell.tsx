import { Code2 } from "lucide-react";
import type { ReactNode } from "react";
import { BalanceTrailMark, LinePilotMark, SignalDockMark } from "./BrandMarks";

function navClass(isActive: boolean) {
  return `flex h-10 items-center rounded-[10px] px-3 text-sm font-semibold transition-colors ${
    isActive ? "bg-violet text-white" : "text-[#B4B8CC] hover:bg-white/5 hover:text-white"
  }`;
}

const siblingLinkClass =
  "flex h-9 items-center gap-2.5 rounded-[10px] px-3 text-[13px] font-medium text-[#B4B8CC] transition-colors hover:bg-white/5 hover:text-white";

export function AppShell({ children }: { children: ReactNode }) {
  const staffPage = window.location.pathname.startsWith("/staff");

  return (
    <div className="min-h-screen lg:flex">
      <aside className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 bg-night px-4 py-3 text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:gap-9 lg:px-4 lg:pb-5 lg:pt-7">
        <a href="/" className="flex items-center gap-3 rounded-[10px] lg:px-2" aria-label="LinePilot home">
          <span className="grid h-[38px] w-[38px] place-items-center rounded-[11px] bg-night-raised">
            <LinePilotMark />
          </span>
          <span>
            <span className="block font-display text-xl font-bold leading-tight tracking-[-0.02em]">LinePilot</span>
            <span className="hidden text-xs text-night-muted sm:block">Live service queues</span>
          </span>
        </a>

        <nav className="flex gap-1 lg:flex-col" aria-label="Primary navigation">
          <a href="/" className={navClass(!staffPage)} aria-current={!staffPage ? "page" : undefined}>Join a queue</a>
          <a href="/staff" className={navClass(staffPage)} aria-current={staffPage ? "page" : undefined}>Staff console</a>
        </nav>

        <div className="mt-auto hidden flex-col gap-5 lg:flex">
          <div className="flex items-start gap-2.5 rounded-xl border border-white/10 p-3">
            <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-aqua" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-night-muted">
              <span className="block text-[13px] font-bold text-white">Server-sent events</span>
              Claims use <code className="text-[11px]">FOR UPDATE SKIP LOCKED</code>, so two counters never call the same person.
            </p>
          </div>
          <div className="flex flex-col gap-0.5 border-t border-white/10 pt-4">
            <p className="px-3 pb-1.5 text-xs text-night-muted">Also by Yashwardhan</p>
            <a href="https://balance-trail.vercel.app" className={siblingLinkClass}><BalanceTrailMark /> BalanceTrail</a>
            <a href="https://signaldock-one.vercel.app" className={siblingLinkClass}><SignalDockMark /> SignalDock</a>
            <a href="https://github.com/YashwardhanV/Line-Pilot" className={siblingLinkClass}><Code2 size={18} aria-hidden="true" /> Source on GitHub</a>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1">{children}</main>
        <footer className="mx-5 flex flex-col gap-1 border-t border-line py-6 text-[13px] text-muted sm:flex-row sm:justify-between lg:mx-10">
          <p><span className="font-semibold text-ink">LinePilot</span> by Yashwardhan Verma</p>
          <p>Fair ordering · Transaction-safe claims · Live SSE updates</p>
        </footer>
      </div>
    </div>
  );
}
