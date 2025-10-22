import { useQuery } from "@tanstack/react-query";
import { BASE_API_URL } from "@/config/app-query-client";
import { Product, PagedResult, ProductFilters } from "@/models/Product.ts";

export function useMenuList(filters: ProductFilters = {}) {
  const {
    page = 1,
    pageSize = 10,
    sort = "name",
    q,
    category,
    diet,
    spicyMax,
  } = filters;

  return useQuery<PagedResult<Product>>({
    queryKey: ["products", page, pageSize, sort, q, category, diet, spicyMax],
    queryFn: async (): Promise<PagedResult<Product>> => {
      const params = new URLSearchParams({
        page: String(page - 1),
        size: String(pageSize),
        sortBy: sort.replace("-", ""),
        sortDir: sort.startsWith("-") ? "desc" : "asc",
      });

      if (q) params.append("name", q);
      if (category) params.append("category", category);
      if (diet) params.append("diet", diet);
      if (spicyMax !== undefined) params.append("spicyMax", String(spicyMax));

      const response = await fetch(`${BASE_API_URL}/products/pageable?${params.toString()}`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });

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
