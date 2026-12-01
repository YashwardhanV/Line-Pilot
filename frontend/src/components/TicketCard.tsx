import type { TokenResponse } from "../types";
import { StatusBadge } from "./StatusBadge";

interface TicketCardProps {
  token: TokenResponse;
  onCancel: () => void;
  onRejoin: () => void;
  cancelling: boolean;
}

export function TicketCard({ token, onCancel, onRejoin, cancelling }: TicketCardProps) {
  return (
    <section className="flex min-w-0 flex-col gap-5 rounded-[18px] bg-night p-6 text-white sm:p-7" aria-labelledby="your-token-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="your-token-title" className="text-[13px] font-semibold text-night-muted">Your token</h2>
        <StatusBadge status={token.status} />
      </div>

      <p className="font-display text-7xl font-semibold leading-[0.9] tracking-[-0.05em] text-aqua tabular-nums sm:text-8xl">
        {token.displayNumber}
      </p>

      {token.status === "CALLED" ? (
        <p className="rounded-xl bg-aqua px-4 py-3 font-display text-xl font-bold leading-snug text-night" role="status">
          It's your turn. Please go to {token.counterLabel ?? "the desk"} now.
        </p>
      ) : null}
      {token.status === "SERVING" && token.counterLabel ? (
        <p className="text-sm font-semibold text-white">Being served at {token.counterLabel}.</p>
      ) : null}

      <dl className="grid gap-4 border-t border-white/10 pt-5 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-semibold text-night-muted">Queue</dt>
          <dd className="mt-1 font-semibold">{token.queueName}</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold text-night-muted">Estimate</dt>
          <dd className="mt-1 font-semibold tabular-nums">{token.estimatedWaitMinutes} minutes · {token.peopleAhead} ahead</dd>
        </div>
      </dl>

      {token.status === "SKIPPED" ? (
        <div className="rounded-xl border border-white/10 p-4">
          <p className="text-sm leading-relaxed text-night-muted">You missed your turn. If you are here now, you can go back in the line with a new number.</p>
          <button type="button" onClick={onRejoin} disabled={cancelling} className="button-board mt-3">
            {cancelling ? "Rejoining…" : "Put me back in the line"}
          </button>
        </div>
      ) : null}
      {token.status === "WAITING" ? (
        <button
          type="button"
          onClick={onCancel}
          disabled={cancelling}
          className="w-fit text-sm font-semibold text-night-muted underline decoration-white/30 underline-offset-4 hover:text-white disabled:opacity-50"
        >
          {cancelling ? "Cancelling…" : "Leave this queue"}
        </button>
      ) : null}
    </section>
  );
}
