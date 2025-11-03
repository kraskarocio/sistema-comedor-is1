import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { TopBar } from "../../../components/TopBar/TopBar";

describe("TopBar", () => {
  it("renders navigation menu", () => {
    render(<TopBar />);
    
    const nav = screen.getByRole("navigation", { name: "Top bar" });
    expect(nav).toBeInTheDocument();
  });

  it("renders menu items", () => {
    render(<TopBar />);
    
    expect(screen.getByRole("link", { name: /add new combo/i })).toBeInTheDocument();
    // expect(screen.getByRole("link", { name: /log out/i })).toBeInTheDocument();
  });

  it("has correct navigation links", () => {
    render(<TopBar />);
    
    const addProductLink = screen.getByRole("link", { name: /add new product/i });
    // const logoutLink = screen.getByRole("link", { name: /log out/i });

    expect(addProductLink).toHaveAttribute("href", "/admin/products/add");
    // expect(logoutLink).toHaveAttribute("href", "/signup");
  });

  it("renders menu items in correct order", () => {
    render(<TopBar />);
    
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(5);
    expect(links[0]).toHaveTextContent(/add new combo/i);
    // expect(links[1]).toHaveTextContent(/log out/i);
  });
});