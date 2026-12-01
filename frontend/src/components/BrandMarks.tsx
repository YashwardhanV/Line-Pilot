// Marks for LinePilot and its two sibling projects, shown in the sidebar.

export function LinePilotMark({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="7" cy="16" r="4.5" fill="#A7F3E3" />
      <circle cx="17" cy="16" r="3.5" stroke="#A7F3E3" strokeWidth="2" />
      <circle cx="26" cy="16" r="3.5" stroke="#A7F3E3" strokeWidth="2" opacity="0.5" />
    </svg>
  );
}

export function BalanceTrailMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M7 9h10M7 16h15M7 23h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="22" cy="9" r="2.5" fill="#2DD4BF" />
      <circle cx="26" cy="16" r="2.5" fill="#F59E0B" />
    </svg>
  );
}

export function SignalDockMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <circle cx="17" cy="17" r="4" fill="#FF6B4A" />
      <circle cx="17" cy="17" r="9.5" stroke="#FF6B4A" strokeWidth="2.5" opacity="0.7" />
      <circle cx="17" cy="17" r="15.5" stroke="#FF6B4A" strokeWidth="2.5" opacity="0.35" />
    </svg>
  );
}
