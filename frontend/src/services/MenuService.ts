import { useQuery } from "@tanstack/react-query";
import { BASE_API_URL } from "@/config/app-query-client";
import { Product, PagedResult, ProductFilters } from "@/models/Product.ts";
import { Combo, ComboFilters } from "@/models/Combo.ts";

export function useMenuList(filters: ProductFilters = {}) {
  const {
    page = 1,
    pageSize = 10,
    sort = "name",
    q,
  } = filters;

  return useQuery<PagedResult<Product>>({
    queryKey: ["products", page, pageSize, sort, q],
    queryFn: async (): Promise<PagedResult<Product>> => {
      const params = new URLSearchParams({
        page: String(page - 1), // backend usa base 0
        size: String(pageSize),
        sortBy: sort.replace("-", ""), // ej. "-price" → "price"
        sortDir: sort.startsWith("-") ? "desc" : "asc",
      });

      if (q) params.append("name", q); // el único filtro soportado

      const response = await fetch(
        `${BASE_API_URL}/products/pageable?${params.toString()}`,
        {
          method: "GET",
          headers: { Accept: "application/json" },
        }
      );

      if (!response.ok) {
        throw new Error("Error al obtener los productos paginados");
      }

      const json = await response.json();

      return {
        items: json.content,
        total: json.totalElements,
        page: json.number + 1,
        pageSize: json.size,
      };
    },
  });
}

export function useComboList(filters: ComboFilters= {}) {
  const {
    page = 1,
    pageSize = 10,
    sort = "name",
    q,
  } = filters;

  return useQuery<PagedResult<Combo>>({
    queryKey: ["combos", page, pageSize, sort, q],
    queryFn: async (): Promise<PagedResult<Combo>> => {
      const params = new URLSearchParams({
        page: String(page - 1), // backend usa base 0
        size: String(pageSize),
        sortBy: sort.replace("-", ""), // ej. "-price" → "price"
        sortDir: sort.startsWith("-") ? "desc" : "asc",
      });

      if (q) params.append("name", q); // el único filtro soportado

      const response = await fetch(
        `${BASE_API_URL}/combos/pageable?${params.toString()}`,
        {
          method: "GET",
          headers: { Accept: "application/json" },
        }
      );

      if (!response.ok) {
        throw new Error("Error al obtener los productos paginados");
      }

      const json = await response.json();

      return {
        items: json.content,
        total: json.totalElements,
        page: json.number + 1,
        pageSize: json.size,
      };
    },
  });
}
