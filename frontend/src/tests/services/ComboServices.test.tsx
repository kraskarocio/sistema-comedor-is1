// src/tests/services/ComboServices.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";

// 1️⃣ Mockear el módulo de configuración
vi.mock("@/config/app-query-client", () => ({
  BASE_API_URL: "http://localhost:3000",
}));

import { getCombo } from "@/services/ComboServices";
import type { Combo } from "@/models/Combo";

const mockCombo: Combo = {
  id: 1,
  name: "Combo de prueba",
  price: 100,
  items: ["Producto 1", "Producto 2"],
};

describe("ComboServices", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("retorna un combo válido cuando la respuesta es 200", async () => {
    vi.stubGlobal("fetch", vi.fn(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockCombo),
      })
    ));

    const result = await getCombo(1);
    expect(result).toEqual(mockCombo);
    expect(fetch).toHaveBeenCalledWith(
      "http://localhost:3000/combos/1",
      { method: "GET", headers: { Accept: "application/json" } }
    );
  });

  it("retorna null cuando la respuesta es 404", async () => {
    vi.stubGlobal("fetch", vi.fn(() =>
      Promise.resolve({ ok: false, status: 404 })
    ));

    const result = await getCombo(999);
    expect(result).toBeNull();
  });

  it("lanza error cuando la respuesta no es ok y no es 404", async () => {
    vi.stubGlobal("fetch", vi.fn(() =>
      Promise.resolve({ ok: false, status: 500 })
    ));

    await expect(getCombo(2)).rejects.toThrow("Error al obtener el combo");
  });
});
