import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBadge } from "./StatusBadge";

describe("StatusBadge", () => {
  it("renders the queue status as a readable label", () => {
    render(<StatusBadge status="SERVING" />);
    expect(screen.getByText("Serving")).toBeInTheDocument();
  });

  it("calls a skipped token a no-show, as staff and customers say it", () => {
    render(<StatusBadge status="SKIPPED" />);
    expect(screen.getByText("No-show")).toBeInTheDocument();
  });
});
