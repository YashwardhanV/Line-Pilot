import type { QueueSnapshot } from "../types";
import { StatusBadge } from "./StatusBadge";

/** The public board customers watch: who is at which counter, and who is coming up. */
export function QueueBoard({ snapshot }: { snapshot: QueueSnapshot | null }) {
  if (!snapshot) {
    return <div className="panel h-80 animate-pulse" aria-label="Loading live queue" />;
  }

  const atCounters = snapshot.tokens.filter((token) => token.status === "CALLED" || token.status === "SERVING");
  const waiting = snapshot.tokens.filter((token) => token.status === "WAITING").slice(0, 8);

  return (
    <section className="panel overflow-hidden" aria-labelledby="live-board-title">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-[18px] sm:px-6">
        <div>
          <h2 id="live-board-title" className="font-display text-xl font-bold tracking-[-0.02em]">{snapshot.queueName}</h2>
          <p className="mt-0.5 text-[13px] text-muted">{snapshot.location}</p>
        </div>
        <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold ${snapshot.open ? "bg-[#E3F7EF] text-[#11633F]" : "bg-line-soft text-muted"}`}>
          {snapshot.open ? "Open for joining" : "Closed to new joins"}
        </span>
      </div>

      <dl className="grid grid-cols-2 border-b border-line">
        <div className="border-r border-line-soft px-5 py-[18px] sm:px-6">
          <dt className="text-[13px] font-semibold text-muted">Waiting</dt>
          <dd className="mt-1.5 font-display text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums">{snapshot.waitingCount}</dd>
        </div>
        <div className="px-5 py-[18px] sm:px-6">
          <dt className="text-[13px] font-semibold text-muted">Est. queue time</dt>
          <dd className="mt-1.5 font-display text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
            {snapshot.estimatedWaitMinutes}<span className="text-lg text-muted"> min</span>
          </dd>
        </div>
      </dl>

      <div className="grid gap-6 px-5 py-6 sm:px-6 lg:grid-cols-2">
        <div>
          <h3 className="text-[13px] font-semibold text-muted">At the counters</h3>
          {atCounters.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No one is being served yet.</p>
          ) : (
            <ul className="mt-2 divide-y divide-line-soft">
              {atCounters.map((token) => (
                <li key={token.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="flex items-baseline gap-3">
                    <span className="font-display text-2xl font-semibold tracking-[-0.03em] tabular-nums">{token.displayNumber}</span>
                    {token.counterLabel ? <span className="text-sm font-semibold text-violet-deep">{token.counterLabel}</span> : null}
                  </span>
                  <StatusBadge status={token.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h3 className="text-[13px] font-semibold text-muted">Coming up</h3>
          {waiting.length === 0 ? (
            <p className="mt-3 text-sm text-muted">The waiting line is clear.</p>
          ) : (
            <ol className="mt-3 flex flex-wrap gap-2">
              {waiting.map((token) => (
                <li key={token.id} className="inline-flex h-9 items-center rounded-lg bg-line-soft px-3 font-display text-base font-semibold tabular-nums">
                  {token.displayNumber}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
