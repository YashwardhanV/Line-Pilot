import type { QueueTokenView } from "../../types";

interface OperatorPanelProps {
  assignedToken: QueueTokenView | null;
  counterLabel: string | null;
  upNext: QueueTokenView[];
  waitingCount: number;
  queueId: number | null;
  busy: boolean;
  onAction: (path: string) => void;
}

function clockTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** The dark "now serving" board: this counter's current token and the one action that moves it on. */
export function OperatorPanel({ assignedToken, counterLabel, upNext, waitingCount, queueId, busy, onAction }: OperatorPanelProps) {
  const counter = counterLabel ?? "your counter";
  const heading = !assignedToken
    ? `${counterLabel ?? "Your counter"} is free`
    : assignedToken.status === "CALLED"
      ? `Called to ${counter}`
      : `Now serving at ${counter}`;
  const moreWaiting = Math.max(0, waitingCount - upNext.length);

  return (
    <section className="flex min-w-0 flex-col gap-6 rounded-[18px] bg-night p-6 text-white sm:p-7" aria-labelledby="operator-heading">
      <h2 id="operator-heading" className="text-[13px] font-semibold text-night-muted">{heading}</h2>

      {assignedToken ? (
        <div className="flex flex-wrap items-end justify-between gap-4">
          <p className="font-display text-7xl font-semibold leading-[0.9] tracking-[-0.05em] text-aqua tabular-nums sm:text-8xl">
            {assignedToken.displayNumber}
          </p>
          <p className="text-[13px] text-night-muted sm:text-right">
            <span className="block text-base font-bold text-white">
              {assignedToken.status === "CALLED" ? "Waiting for the customer" : "In service"}
            </span>
            joined {clockTime(assignedToken.joinedAt)} · {assignedToken.status === "CALLED" ? "called" : "started"} {clockTime(assignedToken.updatedAt)}
          </p>
        </div>
      ) : (
        <div>
          <p className="font-display text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Ready for the next customer</p>
          <p className="mt-2 text-[13px] text-night-muted">
            {waitingCount > 0 ? `${waitingCount} waiting. Calling claims the longest-waiting token.` : "Nobody is waiting right now."}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {!assignedToken ? (
          <button type="button" className="button-board" disabled={busy || queueId === null || waitingCount === 0} onClick={() => onAction(`/queues/${queueId}/call-next`)}>
            Call next
          </button>
        ) : null}
        {assignedToken?.status === "CALLED" ? (
          <>
            <button type="button" className="button-board" disabled={busy} onClick={() => onAction(`/tokens/${assignedToken.id}/start`)}>Start service</button>
            <button
              type="button"
              className="inline-flex h-11 items-center justify-center rounded-[10px] border border-[#FCA5A5]/40 px-[18px] text-sm font-semibold text-[#FCA5A5] transition-colors hover:bg-[#FCA5A5]/10 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={busy}
              onClick={() => onAction(`/tokens/${assignedToken.id}/skip`)}
            >
              Mark no-show
            </button>
          </>
        ) : null}
        {assignedToken?.status === "SERVING" ? (
          <button type="button" className="button-board" disabled={busy} onClick={() => onAction(`/tokens/${assignedToken.id}/complete`)}>Complete service</button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">
        <span className="mr-1.5 text-xs font-semibold text-night-muted">Up next</span>
        {upNext.length === 0 ? (
          <span className="text-[13px] text-night-muted">The line is clear.</span>
        ) : upNext.map((token, index) => (
          <span
            key={token.id}
            className={`inline-flex h-[30px] items-center rounded-lg bg-night-raised px-3 font-display text-[15px] font-semibold tabular-nums ${index === 0 ? "text-white" : "text-[#D4D7E6]"}`}
          >
            {token.displayNumber}
          </span>
        ))}
        {moreWaiting > 0 ? <span className="text-[13px] text-night-muted">+{moreWaiting} more</span> : null}
      </div>
    </section>
  );
}
