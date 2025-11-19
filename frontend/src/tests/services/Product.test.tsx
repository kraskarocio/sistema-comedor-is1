import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import * as ProductServices from "../../services/ProductServices";
import * as TokenContext from "../../services/TokenContext";
import * as ApiHooks from "../../hooks/useApi";

vi.spyOn(TokenContext, "useToken").mockImplementation(() => [
  {
    state: "LOGGED_IN",
    tokenPromise: Promise.resolve({ accessToken: "fake-token" }),
  },
  vi.fn(),
]);

vi.spyOn(ApiHooks, "callApi").mockImplementation(async () => []);

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={createQueryClient()}>{children}</QueryClientProvider>
);

describe("ProductServices hooks - frontend tests", () => {
  beforeEach(() => {
    createQueryClient().clear();
  });

  it("useAllProducts fetches empty product list successfully", async () => {
    const { result, waitFor } = renderHook(() => ProductServices.useAllProducts(), { wrapper });
    await waitFor(() => result.current.isSuccess);
    expect(result.current.data).toEqual([]);
  });

  it("useProductCreate mutation works", async () => {
    const { result, waitFor } = renderHook(() => ProductServices.useProductCreate(), { wrapper });
    result.current.mutate({ name: "Test Product" });
    await waitFor(() => result.current.isSuccess);
    expect(result.current.data).toEqual([]);
  });

  it("useProductUpdate mutation works", async () => {
    const { result, waitFor } = renderHook(() => ProductServices.useProductUpdate(), { wrapper });
    result.current.mutate({ id: 1, name: "Updated Product" });
    await waitFor(() => result.current.isSuccess);
    expect(result.current.data).toEqual([]);
  });

  it("useProductDelete mutation works", async () => {
    const { result, waitFor } = renderHook(() => ProductServices.useProductDelete(), { wrapper });
    result.current.mutate(1);
    await waitFor(() => result.current.isSuccess);
    expect(result.current.data).toEqual([]);
  });
});
