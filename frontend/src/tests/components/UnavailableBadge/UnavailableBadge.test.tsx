import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { UnavailableBadge } from "../../../components/UnavailableBadge/UnavailableBadge";

describe("UnavailableBadge", () => {
  it("renders with default props", () => {
    render(<UnavailableBadge />);
    const badge = screen.getByRole("status");
    
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveTextContent("Currently unavailable");
    expect(badge).toHaveAttribute("aria-live", "polite");
    expect(badge).toHaveAttribute("aria-label", "Currently unavailable");
  });

  it("renders with custom label", () => {
    const customLabel = "Not available now";
    render(<UnavailableBadge label={customLabel} />);
    
    const badge = screen.getByRole("status");
    expect(badge).toHaveTextContent(customLabel);
    expect(badge).toHaveAttribute("aria-label", customLabel);
  });

  it("renders with custom aria-live value", () => {
    render(<UnavailableBadge ariaLive="assertive" />);
    
    const badge = screen.getByRole("status");
    expect(badge).toHaveAttribute("aria-live", "assertive");
  });

  it("applies custom class name", () => {
    render(<UnavailableBadge className="custom-class" />);
    
    const badge = screen.getByRole("status");
    expect(badge).toHaveClass("custom-class");
  
    expect(badge.className).toMatch(/unavailableBadge/);
  });
});