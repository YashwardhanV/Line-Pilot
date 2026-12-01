import type { TokenStatus } from "../types";

const statusStyles: Record<TokenStatus, { label: string; badge: string; dot: string }> = {
  WAITING: { label: "Waiting", badge: "bg-[#EEF0F6] text-[#4A5066]", dot: "bg-[#9CA1B5]" },
  CALLED: { label: "Called", badge: "bg-[#ECEBFE] text-[#3F33C9]", dot: "bg-violet" },
  SERVING: { label: "Serving", badge: "bg-[#E3F7EF] text-[#11633F]", dot: "bg-[#14A06B]" },
  COMPLETED: { label: "Completed", badge: "bg-[#EEF0F6] text-[#4A5066]", dot: "bg-[#14A06B]" },
  SKIPPED: { label: "No-show", badge: "bg-[#FDE7E7] text-[#A32020]", dot: "bg-[#E04848]" },
  CANCELLED: { label: "Cancelled", badge: "bg-[#EEF0F6] text-[#4A5066]", dot: "bg-[#9CA1B5]" },
  EXPIRED: { label: "Expired", badge: "bg-[#EEF0F6] text-[#4A5066]", dot: "bg-[#9CA1B5]" },
};

export function StatusBadge({ status }: { status: TokenStatus }) {
  const style = statusStyles[status];
  return (
    <span className={`inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold ${style.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {style.label}
    </span>
  );
}
