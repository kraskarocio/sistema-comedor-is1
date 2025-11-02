import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { MarketeableCard } from "../../../components/MarketeableCard/MarketeableCard";
import type { Marketeable } from "../../../models/Marketeable";

describe("MarketeableCard", () => {
  const mockMarketeable: Marketeable = {
    id: 1,
    name: "Test Product",
    price: 10.99,
    stock: 5,
    description: "Test description",
    urlImage: "test-image.jpg",
    composedBy: [],
    kind: "product"
  };

 /*  it("renders marketeable information correctly", () => {
    render(<MarketeableCard marketeable={mockMarketeable} />);

    expect(screen.getByText(mockMarketeable.name)).toBeInTheDocument();

    // matcher flexible para ARS antes o después del número
    expect(
      screen.getByText((content) =>
        /(ARS\s*10\.99|10[.,]99\s*ARS)/i.test(content)
      )
    ).toBeInTheDocument();
    
    expect(screen.getByText(mockMarketeable.description)).toBeInTheDocument();
  }); */

  it("handles click event", () => {
    const handleClick = vi.fn();
    render(<MarketeableCard marketeable={mockMarketeable} onClick={handleClick} />);

    const card = screen.getByText(mockMarketeable.name).closest('[class*="MuiCard-root"]');
    fireEvent.click(card!);
    
    expect(handleClick).toHaveBeenCalledWith(mockMarketeable.id);
  });

  it("handles add to cart", () => {
    const handleAddToCart = vi.fn();
    render(<MarketeableCard marketeable={mockMarketeable} onAddToCart={handleAddToCart} />);

    const addButton = screen.getByText(/add to cart/i);
    fireEvent.click(addButton);
    
    expect(handleAddToCart).toHaveBeenCalledWith(mockMarketeable.id, 1);
  });

  it("shows quantity stepper after clicking add", () => {
    render(<MarketeableCard marketeable={mockMarketeable} />);

    const addButton = screen.getByText(/add to cart/i);
    fireEvent.click(addButton);
    
    const quantitySelector = screen.getByRole("spinbutton", { name: /quantity selector/i });
    expect(quantitySelector).toBeInTheDocument();
  });

  it("handles quantity change", () => {
    const handleQuantityChange = vi.fn();
    render(<MarketeableCard marketeable={mockMarketeable} onQuantityChange={handleQuantityChange} />);

    const addButton = screen.getByText(/add to cart/i);
    fireEvent.click(addButton);
    
    const increaseButton = screen.getByRole("button", { name: /increase/i });
    fireEvent.click(increaseButton);
    
    expect(handleQuantityChange).toHaveBeenCalledWith(mockMarketeable.id, 2);
  });

  it("disables interaction when out of stock", () => {
    const outOfStockMarketeable = { ...mockMarketeable, stock: 0 };
    const handleClick = vi.fn();
    
    render(<MarketeableCard marketeable={outOfStockMarketeable} onClick={handleClick} />);

    const card = screen.getByText(outOfStockMarketeable.name).closest('[class*="MuiCard-root"]');
    fireEvent.click(card!);
    
    expect(handleClick).not.toHaveBeenCalled();
    expect(screen.getByText(/currently unavailable/i)).toBeInTheDocument();
  });

  it("limits quantity to available stock", async () => {
    const limitedStockMarketeable = { ...mockMarketeable, stock: 2 };
    render(<MarketeableCard marketeable={limitedStockMarketeable} />);

    const addButton = screen.getByText(/add to cart/i);
    fireEvent.click(addButton);

    const increaseButton = screen.getByRole("button", { name: /increase/i });
    fireEvent.click(increaseButton);
    fireEvent.click(increaseButton);
    fireEvent.click(increaseButton);

    const input = screen.getByRole("spinbutton", { name: /quantity selector/i });
    expect(input).toHaveAttribute("aria-valuenow", "2"); // Should be limited to stock amount
  });
});
