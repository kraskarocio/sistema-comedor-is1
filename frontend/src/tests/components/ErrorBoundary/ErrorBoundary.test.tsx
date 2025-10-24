import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ErrorBoundary } from "../../../components/ErrorBoundary/ErrorBoundary";

const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

const ErrorComponent = () => {
  throw new Error("Test error");
  return null;
};

const NormalComponent = () => <div>Normal content</div>;

describe("ErrorBoundary", () => {
  beforeEach(() => {
    consoleError.mockClear();
  });

  it("renders children when there is no error", () => {
    render(
      <ErrorBoundary>
        <NormalComponent />
      </ErrorBoundary>
    );

    expect(screen.getByText("Normal content")).toBeInTheDocument();
    expect(consoleError).not.toHaveBeenCalled();
  });

  it("renders fallback UI when child throws", () => {
    render(
      <ErrorBoundary>
        <ErrorComponent />
      </ErrorBoundary>
    );

    expect(
      screen.getByText("There was an error. Check the console")
    ).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();
  });

  it("logs error to console", () => {
    render(
      <ErrorBoundary>
        <ErrorComponent />
      </ErrorBoundary>
    );

    expect(consoleError).toHaveBeenCalledWith(expect.any(Error));
  });
});