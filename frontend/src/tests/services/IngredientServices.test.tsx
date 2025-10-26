// src/tests/services/IngredientServices.test.tsx
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createIngredientReq } from "@/services/IngredientServices";

type MockFetch = ReturnType<typeof vi.fn>;

describe("IngredientServices", () => {
  let fetchSpy: MockFetch;

  beforeEach(() => {
    fetchSpy = vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 201,
        json: () => Promise.resolve({ success: true }),
      })
    );
    global.fetch = fetchSpy as unknown as typeof fetch;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("llama a fetch con los datos correctos", async () => {
    const input = { name: " Tomate ", stock: 10 };
    const token = "mocked-token";
    await createIngredientReq(input, token);

    expect(fetchSpy).toHaveBeenCalledWith("/api/ingredients", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      credentials: "include",
      body: JSON.stringify({ name: "Tomate", stock: 10 }),
    });
  });

  it("envía correctamente nombres sin espacios al inicio y fin", async () => {
    const input = { name: " Lechuga ", stock: 5 };
    const token = "test-token";
    await createIngredientReq(input, token);

    const calledBody = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string);
    expect(calledBody.name).toBe("Lechuga");
    expect(calledBody.stock).toBe(5);
  });
});