import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CategoryBadge } from "../../../components/CategoryBadge/CategoryBadge";

describe("CategoryBadge", () => {
  it("renders with correct category label", () => {
    render(<CategoryBadge category="burger" />);
    expect(screen.getByText("Burger")).toBeInTheDocument();
  });

  it("renders each category type correctly", () => {
    const categories = ["burger", "pizza", "coffee", "drink", "salad", "dessert", "side"] as const;
    const labels = ["Burger", "Pizza", "Coffee", "Drink", "Salad", "Dessert", "Side"];

    categories.forEach((category, index) => {
      const { unmount } = render(<CategoryBadge category={category} />);
      expect(screen.getByText(labels[index])).toBeInTheDocument();
      unmount();
    });
  });

  it("applies custom className when provided", () => {
    const customClass = "custom-class";
    render(<CategoryBadge category="burger" className={customClass} />);
    
    const badge = screen.getByText("Burger");
    expect(badge.className).toContain(customClass);
  });

  it("applies default styles", () => {
    render(<CategoryBadge category="burger" />);
    
    const badge = screen.getByText("Burger");
    expect(badge.className).toContain("badge"); 
  });
});