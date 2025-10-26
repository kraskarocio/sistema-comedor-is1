import { render, screen } from "@testing-library/react";
// import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Login } from "./Login";
// import { fireEvent } from "@testing-library/react";

describe("Login component - integration", () => {

  /* it("calls onSubmit with username and password on successful form submission", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const passwordInput = screen.getByTestId("password-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(usernameInput, { target: { value: "juanperez@fi.uba.ar" } });
    fireEvent.change(passwordInput, { target: { value: "Password123" } });
    await userEvent.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith({
      email: "juanperez@fi.uba.ar",
      password: "Password123",
    });
  });

  it("does not call onSubmit if username is empty", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const passwordInput = screen.getByTestId("password-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(passwordInput, { target: { value: "Password123" } });

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Required field/i)).toBeInTheDocument();
  });

  it("does not call onSubmit if password is empty", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(usernameInput, { target: { value: "juanperez@fi.uba.ar" } });

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Required field/i)).toBeInTheDocument();
  }); */

  it("shows submitError if passed as prop", async () => {
    const mockOnSubmit = vi.fn();
    const fakeServiceError = new Error("Please try again");
    render(<Login onSubmit={mockOnSubmit} submitError={fakeServiceError} />);

		expect(screen.getByText(/Please try again/i)).toBeInTheDocument();
  });

  /* it("does not call onSubmit if email does not contain @", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const passwordInput = screen.getByTestId("password-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(usernameInput, { target: { value: "juanperez.fi.uba.ar" } });
    fireEvent.change(passwordInput, { target: { value: "Password123" } });

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Invalid email address/i)).toBeInTheDocument();
  });

  it("does not call onSubmit if email does not contain a dot", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const passwordInput = screen.getByTestId("password-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(usernameInput, { target: { value: "juanperez@fiubaar" } });
    fireEvent.change(passwordInput, { target: { value: "Password123" } });

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Invalid email address/i)).toBeInTheDocument();
  });

  it("does not call onSubmit if email is shorter than 4 characters", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const passwordInput = screen.getByTestId("password-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(usernameInput, { target: { value: "j@a" } });
    fireEvent.change(passwordInput, { target: { value: "Password123" } });

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Invalid email address/i)).toBeInTheDocument();
  });

  it("does not call onSubmit if password is shorter than 4 character", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const passwordInput = screen.getByTestId("password-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(usernameInput, { target: { value: "juanperez@fi.uba.ar" } });
    fireEvent.change(passwordInput, { target: { value: "123" } });

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Invalid password/i)).toBeInTheDocument();
  });

  it("does not call onSubmit if password does not have a number", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const passwordInput = screen.getByTestId("password-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(usernameInput, { target: { value: "juanperez@fi.uba.ar" } });
    fireEvent.change(passwordInput, { target: { value: "Password" } });

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Invalid password/i)).toBeInTheDocument();
  }); */
});
