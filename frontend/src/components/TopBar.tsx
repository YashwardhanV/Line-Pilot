import type { ReactNode } from "react";

type ConnectionState = "idle" | "live" | "reconnecting";

const connection: Record<ConnectionState, { label: string; dot: string }> = {
  live: { label: "Live", dot: "bg-[#14A06B] shadow-[0_0_0_4px_rgba(20,160,107,0.15)]" },
  reconnecting: { label: "Reconnecting", dot: "bg-[#D98E04] shadow-[0_0_0_4px_rgba(217,142,4,0.15)]" },
  idle: { label: "Not connected", dot: "bg-[#9CA1B5]" },
};

function clockTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

interface TopBarProps {
  connectionState: ConnectionState;
  updatedAt?: string;
  children?: ReactNode;
}

/** Thin bar above each page: whether the live queue stream is connected, plus page actions. */
export function TopBar({ connectionState, updatedAt, children }: TopBarProps) {
  const state = connection[connectionState];
  return (
    <div className="flex min-h-[68px] flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3 lg:px-10">
      <p className="flex items-center gap-2.5 text-[13px]" role="status">
        <span className={`h-2 w-2 rounded-full ${state.dot}`} aria-hidden="true" />
        <span className="font-semibold">{state.label}</span>
        {connectionState === "live" && updatedAt ? (
          <span className="text-muted">· queue updated {clockTime(updatedAt)}</span>
        ) : null}
      </p>
      {children ? <div className="flex items-center gap-3.5 text-[13px]">{children}</div> : null}
    </div>
  );
}
