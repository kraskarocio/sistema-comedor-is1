import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { UnderConstruction } from "../../../components/UnderConstruction/UnderConstruction";

describe("UnderConstruction", () => {
  it("renders heading with construction emoji", () => {
    render(<UnderConstruction />);
    const heading = screen.getByRole("heading", { level: 1 });
    
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent("🚧");
    expect(heading).toHaveTextContent("Under construction");
  });

  it("renders message about work in progress", () => {
    render(<UnderConstruction />);
    
    expect(screen.getByText(/we're still working on this/i)).toBeInTheDocument();
    expect(screen.getByText(/come back soon!/i)).toBeInTheDocument();
  });
});