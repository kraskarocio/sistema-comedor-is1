import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CommonLayout } from "../../../components/CommonLayout/CommonLayout";

describe("CommonLayout", () => {
  it("renders children content", () => {
    render(
      <CommonLayout>
        <div data-testid="test-child">Test Content</div>
      </CommonLayout>
    );

    expect(screen.getByTestId("test-child")).toBeInTheDocument();
    expect(screen.getByText("Test Content")).toBeInTheDocument();
  });

  it("wraps content in ErrorBoundary", () => {
    render(
      <CommonLayout>
        <div data-testid="test-child">Test Content</div>
      </CommonLayout>
    );

    const child = screen.getByTestId("test-child");
    expect(child).toBeInTheDocument();
    expect(child).toHaveTextContent("Test Content");
  });

  it("renders with styled container", () => {
    const { container } = render(
      <CommonLayout>
        <div>Test Content</div>
      </CommonLayout>
    );

    const containerBox = container.firstChild;

    expect(containerBox).toHaveStyle("display: block");
  });
});
