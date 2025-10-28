import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { BrandDetail } from "../../../components/BrandDetail/BrandDetail";

describe("BrandDetail", () => {
  const mockBrand = {
    id: 1,
    name: "Test Brand"
  };

  it("renders brand name", () => {
    render(<BrandDetail brand={mockBrand} />);
    const nameElement = screen.getByText((_, element) => {
      return element?.tagName.toLowerCase() === 'li' && 
             element?.textContent?.includes('Test Brand');
    });
    expect(nameElement).toBeInTheDocument();
  });
});