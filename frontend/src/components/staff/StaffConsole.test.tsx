import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { QueueSnapshot, QueueTokenView } from "../../types";
import { OperatorPanel } from "./OperatorPanel";
import { QueueTable } from "./QueueTable";

function token(id: number, displayNumber: string, status: QueueTokenView["status"], counterLabel: string | null = null): QueueTokenView {
  return {
    id,
    displayNumber,
    status,
    claimedBy: counterLabel ? "Priya" : null,
    counterLabel,
    joinedAt: "2026-08-07T08:00:00Z",
    updatedAt: "2026-08-07T08:10:00Z",
  };
}

function snapshot(tokens: QueueTokenView[]): QueueSnapshot {
  return {
    queueId: 1,
    queueName: "Passport services",
    location: "Hall B",
    open: true,
    waitingCount: tokens.filter((entry) => entry.status === "WAITING").length,
    estimatedWaitMinutes: 12,
    averageServiceMinutes: 4,
    activeStaff: 2,
    generatedAt: "2026-08-07T08:12:00Z",
    tokens,
  };
}

describe("QueueTable", () => {
  it("numbers waiting tokens in call order and estimates each wait like the customer view", () => {
    render(
      <QueueTable
        snapshot={snapshot([
          token(1, "A-001", "SERVING", "Counter 1"),
          token(2, "A-002", "WAITING"),
          token(3, "A-003", "WAITING"),
          token(4, "A-004", "WAITING"),
        ])}
      />,
    );

    const rows = screen.getAllByRole("row").slice(1);
    // One person at a counter and two staff: A-002 has 1 ahead, A-003 has 2, A-004 has 3.
    expect(within(rows[1]).getByText("1")).toBeInTheDocument();
    expect(within(rows[1]).getByText("4 min")).toBeInTheDocument();
    expect(within(rows[2]).getByText("4 min")).toBeInTheDocument();
    expect(within(rows[3]).getByText("3")).toBeInTheDocument();
    expect(within(rows[3]).getByText("8 min")).toBeInTheDocument();
  });
});

describe("OperatorPanel", () => {
  const baseProps = { counterLabel: "Counter 3", queueId: 1, busy: false };

  it("offers only Call next when the counter is free, and disables it when nobody is waiting", () => {
    const onAction = vi.fn();
    const { rerender } = render(<OperatorPanel {...baseProps} assignedToken={null} upNext={[]} waitingCount={0} onAction={onAction} />);
    expect(screen.getByRole("button", { name: "Call next" })).toBeDisabled();

    rerender(<OperatorPanel {...baseProps} assignedToken={null} upNext={[token(2, "A-002", "WAITING")]} waitingCount={5} onAction={onAction} />);
    fireEvent.click(screen.getByRole("button", { name: "Call next" }));
    expect(onAction).toHaveBeenCalledWith("/queues/1/call-next");
    expect(screen.getByText("+4 more")).toBeInTheDocument();
  });

  it("lets staff start service or mark a no-show for a called token", () => {
    const onAction = vi.fn();
    render(<OperatorPanel {...baseProps} assignedToken={token(7, "A-007", "CALLED", "Counter 3")} upNext={[]} waitingCount={0} onAction={onAction} />);

    expect(screen.getByText("A-007")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Call next" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Mark no-show" }));
    expect(onAction).toHaveBeenCalledWith("/tokens/7/skip");
  });
});
