import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Login } from "./Login";
import { fireEvent } from "@testing-library/react";

describe("Login component - integration", () => {

  it("calls onSubmit with username and password on successful form submission", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const passwordInput = screen.getByTestId("password-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(usernameInput, { target: { value: "juanperez@fi.uba.ar" } });
    fireEvent.change(passwordInput, { target: { value: "Password123" } });
    await userEvent.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledWith({
      username: "juanperez@fi.uba.ar",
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
    expect(screen.getByText(/Username must not be empty/i)).toBeInTheDocument();
  });

  it("does not call onSubmit if password is empty", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    fireEvent.change(usernameInput, { target: { value: "juanperez@fi.uba.ar" } });

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Password must not be empty/i)).toBeInTheDocument();
  });

  it("shows submitError if passed as prop", async () => {
    const mockOnSubmit = vi.fn();
    const fakeServiceError = new Error("Network Error");
    render(<Login onSubmit={mockOnSubmit} submitError={fakeServiceError} />);

    expect(screen.getByText(/Error en los servicios. Vuelva a intentar el login, disculpe las molestias/i)).toBeInTheDocument();
  });

  it("does not call onSubmit if username or password is invalid", async () => {
    const mockOnSubmit = vi.fn();
    render(<Login onSubmit={mockOnSubmit} submitError={null} />);

    const usernameInput = screen.getByTestId("email-input");
    const passwordInput = screen.getByTestId("password-input");
    const submitButton = screen.getByRole("button", { name: /submit/i });

    // Username demasiado corto / inválido según tu schema
    fireEvent.change(usernameInput, { target: { value: "jp" } });
    fireEvent.change(passwordInput, { target: { value: "123" } });
    await userEvent.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/Email inválido/i)).toBeInTheDocument();
    expect(screen.getByText(/Contraseña inválida/i)).toBeInTheDocument();
  });

});
