import { BASE_API_URL } from "@/config/app-query-client";
import type { Combo } from "@/models/Combo.ts";


export async function getCombo(id: number): Promise<Combo | null> {
  const response = await fetch(`${BASE_API_URL}/combos/${id}`, {
    method: "GET",
    headers: { Accept: "application/json" },
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Error al obtener el combo");

  return await response.json();
}