import { render, screen } from "@testing-library/react";
// import userEvent from "@testing-library/user-event";
import { describe, it, vi, beforeEach, expect } from "vitest";
import { SignupScreen } from "./SignupScreen";
import { TokenProvider } from "@/services/TokenContext";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

// Mock antes de cualquier import que use BASE_API_URL 
vi.mock("@/config/app-query-client", () => ({
  BASE_API_URL: "http://localhost:3000",
  appQueryClient: {},
}));

// Mock de useSignup para reemplazar llamadas reales al backend
const mockMutate = vi.fn();
vi.mock("@/services/UserServices", () => ({
  useSignup: () => ({
    mutate: mockMutate,
    error: null,
  }),
}));

// Helper para renderizar con providers
const renderWithProviders = (ui: React.ReactElement) => {
  const queryClient = new QueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <TokenProvider>{ui}</TokenProvider>
    </QueryClientProvider>
  );
};

describe("SignupScreen - UI tests", () => {
  beforeEach(() => {
    mockMutate.mockReset();
  });

  it("renders all required input fields", () => {
    renderWithProviders(<SignupScreen />);
    const fields = [
      "name-input",
      "surname-input",
      "email-input",
      "password-input",
      "photo-input",
      "age-input",
      "gender-input",
      "address-input",
    ];
    fields.forEach((field) => {
      expect(screen.getByTestId(field)).toBeInTheDocument();
    });
  });

  /* it("validates email format correctly", async () => {
    renderWithProviders(<SignupScreen />);
    const email = screen.getByTestId("email-input");

    await userEvent.type(email, "bademail");
    await userEvent.tab();
    expect(await screen.findByText(/Invalid email address/i)).toBeInTheDocument();

    await userEvent.clear(email);
    await userEvent.type(email, "a@b");
    await userEvent.tab();
    expect(await screen.findByText(/Invalid email address/i)).toBeInTheDocument();

    await userEvent.clear(email);
    await userEvent.type(email, "a@b.com");
    await userEvent.tab();
    await waitFor(() =>
      expect(screen.queryByText(/Invalid email address/i)).toBeNull()
    );
  });

  it("validates password rules correctly", async () => {
    renderWithProviders(<SignupScreen />);
    const password = screen.getByTestId("password-input");

    await userEvent.type(password, "short");
    await userEvent.tab();
    expect(
      await screen.findByText(/Password must be at least 8 characters long/i)
    ).toBeInTheDocument();

    await userEvent.clear(password);
    await userEvent.type(password, "longpassword");
    await userEvent.tab();
    expect(
      await screen.findByText(/Password must contain at least one number/i)
    ).toBeInTheDocument();
  });

  it("toggles password visibility", async () => {
    renderWithProviders(<SignupScreen />);
    const passwordInput = screen.getByTestId("password-input");
    const toggle = screen.getByRole("button", { name: /toggle password/i });
    await userEvent.click(toggle);
    expect(passwordInput).toHaveAttribute("type", "text");
  });

  it("handles mutate error for existing email", async () => {
    mockMutate.mockImplementation(() => {
      throw { message: "Email ya existente" };
    });

    renderWithProviders(<SignupScreen />);
    await userEvent.type(screen.getByTestId("email-input"), "existing@example.com");

    const submitButton = screen.getByRole("button", { name: /submit/i });
    expect(submitButton).toBeDisabled();
  });

  it("handles generic mutate error", async () => {
    mockMutate.mockImplementation(() => {
      throw { message: "Server error" };
    });

    renderWithProviders(<SignupScreen />);
    await userEvent.type(screen.getByTestId("email-input"), "fail@example.com");

    const submitButton = screen.getByRole("button", { name: /submit/i });
    expect(submitButton).toBeDisabled();
  }); */
});
