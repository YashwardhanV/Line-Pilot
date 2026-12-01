import { StatusBadge } from "../StatusBadge";
import type { HistoryPage } from "../../types";

interface HistoryTableProps {
  history: HistoryPage | null;
  onPrevious: () => void;
  onNext: () => void;
}

function dateTime(value: string) {
  return new Date(value).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function HistoryTable({ history, onPrevious, onNext }: HistoryTableProps) {
  return (
    <section className="panel overflow-hidden" aria-labelledby="history-title">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-[18px]">
        <h2 id="history-title" className="font-display text-xl font-bold tracking-[-0.02em]">Queue history</h2>
        <span className="text-[13px] text-muted">{history?.totalElements ?? 0} records</span>
      </div>
      <div className="overflow-x-auto">
        <table className="data-table w-full min-w-[720px]">
          <thead>
            <tr><th>Token</th><th>Customer</th><th>Status</th><th>Staff</th><th className="!text-right">Joined</th></tr>
          </thead>
          <tbody>
            {history?.content.map((item) => (
              <tr key={item.id}>
                <td className="font-display !text-base font-semibold tabular-nums">{item.displayNumber}</td>
                <td className="font-medium">{item.customerName}</td>
                <td><StatusBadge status={item.status} /></td>
                <td className="text-muted">{item.claimedBy ? `${item.claimedBy}${item.counterLabel ? ` · ${item.counterLabel}` : ""}` : "—"}</td>
                <td className="text-right text-muted tabular-nums">{dateTime(item.joinedAt)}</td>
              </tr>
            ))}
            {history?.content.length === 0 ? <tr><td colSpan={5} className="py-12 text-center text-muted">No history yet.</td></tr> : null}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
        <button type="button" className="button-secondary h-9 px-3.5" disabled={!history || history.page === 0} onClick={onPrevious}>Previous</button>
        <span className="text-[13px] text-muted">Page {(history?.page ?? 0) + 1} of {Math.max(history?.totalPages ?? 1, 1)}</span>
        <button type="button" className="button-secondary h-9 px-3.5" disabled={!history || history.page + 1 >= history.totalPages} onClick={onNext}>Next</button>
      </div>
    </section>
  );
}
