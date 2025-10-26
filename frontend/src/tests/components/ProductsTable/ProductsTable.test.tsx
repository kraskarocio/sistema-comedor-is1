import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProductsTable } from "../../../components/ProductsTable/ProductsTable";

describe("ProductsTable", () => {
  it("renders table with header", () => {
    render(<ProductsTable />);
    
    const headers = screen.getAllByRole("columnheader");
    expect(headers).toHaveLength(5); 
    expect(headers[0]).toHaveTextContent(/name/i);
  });

  it("displays rows", () => {
    render(<ProductsTable />);
    
    const table = screen.getByRole("table");
    const tbody = table.querySelector("tbody");
    expect(tbody).toBeInTheDocument();

    const rows = tbody!.querySelectorAll("tr");
    expect(rows.length).toBeGreaterThan(0);
  });

  it("sorts table when clicking on sortable headers", async () => {
    render(<ProductsTable />);
    
    const nameHeaderButton = screen.getByRole("button", { name: /name/i });
    fireEvent.click(nameHeaderButton);
    
    const sortIcon = within(nameHeaderButton).getByTestId("ArrowDownwardIcon");
    expect(sortIcon).toBeInTheDocument();
    
    const table = screen.getByRole("table");
    const tbody = table.querySelector("tbody");
    const firstRow = tbody!.querySelector("tr");
    expect(firstRow).toBeInTheDocument();
  });

  it("displays table actions", () => {
    render(<ProductsTable />);
    
    const table = screen.getByRole("table");
    const tbody = table.querySelector("tbody");
    const firstRow = tbody!.querySelector("tr");
    
    const editButton = within(firstRow!).getByText(/edit/i);
    const deleteButton = within(firstRow!).getByText(/delete/i);
    
    expect(editButton).toBeInTheDocument();
    expect(deleteButton).toBeInTheDocument();
  });

  it("can sort by multiple columns", () => {
    render(<ProductsTable />);
    
    const headers = screen.getAllByRole("columnheader");
    
    const nameButton = within(headers[0]).getByRole("button");
    fireEvent.click(nameButton);
    
    const priceButton = within(headers[2]).getByRole("button");
    fireEvent.click(priceButton);
    
    expect(within(nameButton).getByTestId("ArrowDownwardIcon")).toBeInTheDocument();
    expect(within(priceButton).getByTestId("ArrowDownwardIcon")).toBeInTheDocument();
  });
});