import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { AddToCartButton } from "../../../components/AddToCartButton/AddToCartButton";

describe("AddToCartButton", () => {
  it("renders with default props", () => {
    render(<AddToCartButton />);
    const button = screen.getByRole("button");
    expect(button).toBeInTheDocument();
  });

  it("uses custom label", () => {
    const label = "Add Pizza to cart";
    render(<AddToCartButton label={label} />);
    const button = screen.getByLabelText(label);
    expect(button).toBeInTheDocument();
  });

  it("applies custom size", () => {
    const size = 60;
    render(<AddToCartButton size={size} />);
    const button = screen.getByRole("button");
    expect(button).toHaveStyle({ "--size": "60px" });
  });

  it("applies custom size with units", () => {
    const size = "2rem";
    render(<AddToCartButton size={size} />);
    const button = screen.getByRole("button");
    expect(button).toHaveStyle({ "--size": "2rem" });
  });

  it("calls onClick handler when clicked", async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(<AddToCartButton onClick={onClick} />);
    
    const button = screen.getByRole("button");
    await user.click(button);
    
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("applies custom className", () => {
    const customClass = "custom-class";
    render(<AddToCartButton className={customClass} />);
    const button = screen.getByRole("button");
    expect(button).toHaveClass(customClass);
  });

  it("stops propagation when stopPropagation is true", async () => {
    const onClick = vi.fn();
    const onParentClick = vi.fn();
    const user = userEvent.setup();

    render(
      <div onClick={onParentClick}>
        <AddToCartButton onClick={onClick} stopPropagation={true} />
      </div>
    );
    
    const button = screen.getByRole("button");
    await user.click(button);
    
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onParentClick).not.toHaveBeenCalled();
  });

  it("allows propagation when stopPropagation is false", async () => {
    const onClick = vi.fn();
    const onParentClick = vi.fn();
    const user = userEvent.setup();

    render(
      <div onClick={onParentClick}>
        <AddToCartButton onClick={onClick} stopPropagation={false} />
      </div>
    );
    
    const button = screen.getByRole("button");
    await user.click(button);
    
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onParentClick).toHaveBeenCalledTimes(1);
  });
});