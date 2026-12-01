import type { QueueSnapshot } from "../../types";
import { StatusBadge } from "../StatusBadge";

function Stat({ label, value, unit }: { label: string; value: number; unit?: string }) {
  return (
    <div className="flex flex-col gap-1.5 px-5 py-[18px]">
      <dt className="text-[13px] font-semibold text-muted">{label}</dt>
      <dd className="font-display text-[34px] font-semibold leading-none tracking-[-0.03em] tabular-nums">
        {value}
        {unit ? <span className="text-lg text-muted"> {unit}</span> : null}
      </dd>
    </div>
  );
}

/** Queue numbers and who is at which counter, both straight from the live snapshot. */
export function QueueStats({ snapshot }: { snapshot: QueueSnapshot | null }) {
  if (!snapshot) {
    return <div className="panel min-h-[280px] animate-pulse" aria-label="Loading queue summary" />;
  }

  const atCounters = snapshot.tokens.filter((token) => token.status === "CALLED" || token.status === "SERVING");

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <dl className="panel grid grid-cols-2 divide-line-soft overflow-hidden [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(-n+2)]:border-line-soft [&>*:nth-child(odd)]:border-r [&>*:nth-child(odd)]:border-line-soft">
        <Stat label="Waiting" value={snapshot.waitingCount} />
        <Stat label="Est. queue time" value={snapshot.estimatedWaitMinutes} unit="min" />
        <Stat label="Avg. service" value={snapshot.averageServiceMinutes} unit="min" />
        <Stat label="Staff on duty" value={snapshot.activeStaff} />
      </dl>

      <section className="panel flex-1 py-1.5" aria-labelledby="counters-heading">
        <h2 id="counters-heading" className="px-5 pb-1 pt-3 text-[13px] font-semibold text-muted">At the counters</h2>
        {atCounters.length === 0 ? (
          <p className="px-5 py-3 text-sm text-muted">No counter is busy right now.</p>
        ) : (
          <ul>
            {atCounters.map((token) => (
              <li key={token.id} className="flex items-center justify-between gap-3 px-5 py-2.5">
                <span className="text-sm font-semibold">{token.counterLabel ?? token.claimedBy ?? "Counter"}</span>
                <span className="flex items-center gap-2.5">
                  <span className="font-display text-[15px] font-semibold tabular-nums">{token.displayNumber}</span>
                  <StatusBadge status={token.status} />
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
