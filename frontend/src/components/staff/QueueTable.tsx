import { estimateMinutes } from "../../queuePosition";
import type { QueueSnapshot } from "../../types";
import { StatusBadge } from "../StatusBadge";

function clockTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** Every active token on the live board, in the order counters will call them. */
export function QueueTable({ snapshot }: { snapshot: QueueSnapshot | null }) {
  if (!snapshot) {
    return <div className="panel h-72 animate-pulse" aria-label="Loading live queue" />;
  }

  const atCounters = snapshot.tokens.filter((token) => token.status !== "WAITING").length;
  let waitingIndex = 0;
  const rows = snapshot.tokens.map((token) => {
    if (token.status !== "WAITING") {
      return { token, position: "—", wait: token.status === "CALLED" ? "now" : "—" };
    }
    // Same rule as the customer view: everyone at a counter, plus everyone who joined earlier.
    const peopleAhead = atCounters + waitingIndex;
    waitingIndex += 1;
    const minutes = estimateMinutes(peopleAhead, snapshot.averageServiceMinutes, snapshot.activeStaff);
    return { token, position: String(waitingIndex), wait: minutes === 0 ? "next" : `${minutes} min` };
  });

  return (
    <section className="panel overflow-hidden" aria-labelledby="queue-table-heading">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-[18px]">
        <h2 id="queue-table-heading" className="font-display text-xl font-bold tracking-[-0.02em]">{snapshot.queueName}</h2>
        <p className="text-[13px] text-muted">{snapshot.location} · fair ordering by join time</p>
      </div>
      {rows.length === 0 ? (
        <p className="px-5 py-12 text-center text-sm text-muted">The line is clear. New customers show up here the moment they join.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="data-table w-full min-w-[640px]">
            <thead>
              <tr>
                <th className="w-12">#</th>
                <th>Token</th>
                <th>Status</th>
                <th>Counter</th>
                <th>Staff</th>
                <th className="!text-right">Joined</th>
                <th className="!text-right">Est. wait</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ token, position, wait }) => (
                <tr key={token.id}>
                  <td className="font-display text-muted tabular-nums">{position}</td>
                  <td className="font-display !text-base font-semibold tabular-nums">{token.displayNumber}</td>
                  <td><StatusBadge status={token.status} /></td>
                  <td className="text-muted">{token.counterLabel ?? "—"}</td>
                  <td className="text-muted">{token.claimedBy ?? "—"}</td>
                  <td className="text-right text-muted tabular-nums">{clockTime(token.joinedAt)}</td>
                  <td className="text-right font-display font-semibold tabular-nums">{wait}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
