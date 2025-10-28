import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import * as TokenContext from "@/services/TokenContext";

vi.mock("@/services/TokenContext", () => ({
  useToken: vi.fn(() => [{ state: "LOGGED_OUT" }, vi.fn()]),
}));

vi.mock("@/config/app-query-client", () => ({
  BASE_API_URL: "http://localhost:3000",
}));

// ✅ Cambié el import para que apunte correctamente a src/services
import { useLogin } from "@/services/UserServices";

describe("UserServices - useLogin / auth error handling", () => {
  let globalFetch: typeof global.fetch;

  beforeEach(() => {
    globalFetch = global.fetch;
  });

  afterEach(() => {
    global.fetch = globalFetch;
    vi.restoreAllMocks();
  });

  function renderUseLogin() {
    const queryClient = new QueryClient();
    return renderHook(() => useLogin(), {
      wrapper: ({ children }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
      ),
    });
  }

  it("throws 'No account found.' on 404", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: false, status: 404, text: () => Promise.resolve("") })
    );

    const { result } = renderUseLogin();

    await expect(
      result.current.mutateAsync({ email: "test@test.com", password: "1234" })
    ).rejects.toThrow("No account found.");
  });

  it("throws 'Invalid email or password.' on 401", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: false, status: 401, text: () => Promise.resolve("") })
    );

    const { result } = renderUseLogin();

    await expect(
      result.current.mutateAsync({ email: "test@test.com", password: "1234" })
    ).rejects.toThrow("Invalid email or password.");
  });

  it("throws message from JSON if present", async () => {
    const errorJson = { message: "Custom server message" };
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 400,
        text: () => Promise.resolve(JSON.stringify(errorJson)),
      })
    );

    const { result } = renderUseLogin();

    await expect(
      result.current.mutateAsync({ email: "test@test.com", password: "1234" })
    ).rejects.toThrow("Custom server message");
  });

  it("throws 'Please try again.' for other errors", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 500,
        text: () => Promise.resolve("Something went wrong"),
      })
    );

    const { result } = renderUseLogin();

    await expect(
      result.current.mutateAsync({ email: "test@test.com", password: "1234" })
    ).rejects.toThrow("Please try again.");
  });

  it("calls setToken correctly on success", async () => {
    const fakeTokens = { accessToken: "abc", refreshToken: "def" };
    global.fetch = vi.fn(() =>
      Promise.resolve({ ok: true, json: () => Promise.resolve(fakeTokens) })
    );

    const setTokenMock = vi.fn();
    (TokenContext.useToken as jest.Mock).mockReturnValue([{ state: "LOGGED_OUT" }, setTokenMock]);

    const { result } = renderUseLogin();
    await result.current.mutateAsync({ email: "test@test.com", password: "1234" });

    expect(setTokenMock).toHaveBeenCalledWith({ state: "LOGGED_IN", tokens: fakeTokens });
  });
});
