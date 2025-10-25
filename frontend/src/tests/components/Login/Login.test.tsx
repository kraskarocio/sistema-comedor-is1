import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Login } from "../../../components/Login/Login";
import { LoginRequest } from "@/models/Login";
import React from "react";

type FieldProps = {
  label: string;
  testId?: string;
};

type FieldObject = {
  TextField: (props: FieldProps) => React.ReactNode;
  PasswordField: (props: FieldProps) => React.ReactNode;
};

type AppFormContextType = {
  AppForm: (props: React.PropsWithChildren) => React.ReactNode;
  FormContainer: (
    props: React.PropsWithChildren<{ extraError?: Error }>
  ) => React.ReactNode;
  AppField: (props: {
    name: string;
    children: (field: FieldObject) => React.ReactNode;
  }) => React.ReactNode;
};

vi.mock("@/config/use-app-form", () => ({
  useAppForm: ({
    onSubmit,
  }: {
    onSubmit: (value: { value: LoginRequest }) => Promise<void> | void;
  }): AppFormContextType => ({
    AppForm: ({ children }: React.PropsWithChildren) => (
      <form
        data-testid="login-form"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit({
            value: { email: "test@example.com", password: "password123" },
          });
        }}
      >
        {children}
      </form>
    ),
    FormContainer: ({
      children,
      extraError,
    }: React.PropsWithChildren<{ extraError?: Error }>) => (
      <div>
        {children}
        {extraError && <div role="alert">{extraError.message}</div>}
      </div>
    ),
    AppField: ({
      name,
      children,
    }: {
      name: string;
      children: (field: FieldObject) => React.ReactNode;
    }) => {
      const field: FieldObject = {
        TextField: ({ label, testId }: FieldProps) => (
          <input
            type="text"
            placeholder={label}
            data-testid={testId}
            name={name}
          />
        ),
        PasswordField: ({ label }: FieldProps) => (
          <input type="password" placeholder={label} name={name} />
        ),
      };
      return children(field);
    },
  }),
}));

describe("Login", () => {
  it("renders welcome messages", () => {
    render(<Login onSubmit={() => {}} submitError={null} />);
    expect(screen.getByText("Welcome back!")).toBeInTheDocument();
    expect(screen.getByText("Sign in to continue")).toBeInTheDocument();
  });

  it("renders login form fields", () => {
    render(<Login onSubmit={() => {}} submitError={null} />);
    expect(screen.getByTestId("email-input")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
  });

  it("renders signup link", () => {
    render(<Login onSubmit={() => {}} submitError={null} />);
    const signupLink = screen.getByText("Sign Up");
    expect(signupLink).toBeInTheDocument();
    expect(signupLink.closest("a")).toHaveAttribute("href", "/signup");
  });

  it("renders error message when provided", () => {
    const error = new Error("Test error");
    render(<Login onSubmit={() => {}} submitError={error} />);
    expect(screen.getByText("Test error")).toBeInTheDocument();
  });
});