import { useQuery } from "@tanstack/react-query";
import { BASE_API_URL } from "@/config/app-query-client";
import { Marketeable, PagedResult, MarketeableFilters, mapPaged, toMarketeable } from "@/models/Marketeable.ts";
import { ProductDTO } from '@/models/ProductDTO';
import type { ComboDTO } from '@/models/ComboDTO';

export type Endpoint = 'products' | 'combos';

export function useTypedMarketeables(endpoint: Endpoint, filters: MarketeableFilters){
  if (endpoint === 'products') {
    return useMarketeableList<ProductDTO>(endpoint, filters);
  }
  return useMarketeableList<ComboDTO>(endpoint, filters);
}

export function useMarketeableList<TDto extends ProductDTO|ComboDTO> (endpoint: string,filters: MarketeableFilters = {}) {
  const { page = 1, pageSize = 10, sort = 'name', q } = filters;

  return useQuery<PagedResult<TDto>, Error, PagedResult<Marketeable>>({
    queryKey: ['products', page, pageSize, sort, q],
    queryFn: async (): Promise<PagedResult<TDto>> => {
      const params = new URLSearchParams({
        page: String(page - 1),
        size: String(pageSize),
        sortBy: sort.replace('-', ''),
        sortDir: sort.startsWith('-') ? 'desc' : 'asc',
      });
      if (q) params.append('name', q);

      const res = await fetch(`${BASE_API_URL}/${endpoint}/pageable?${params}`, {
        headers: { Accept: 'application/json' },
      });
      if (!res.ok) throw new Error('Error al obtener productos');
      const json = await res.json();

      return {
        items: json.content,
        total: json.totalElements,
        page: json.number + 1,
        pageSize: json.size,
      };
    },
    select: (data) => mapPaged(data, toMarketeable),
  });
}
