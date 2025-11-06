import { useQuery } from '@tanstack/react-query';

import { BASE_API_URL } from '@/config/app-query-client';
import { Combo } from '@/models/Combo';
import { Marketeable, MarketeableFilters, PagedResult, mapPaged, toMarketeable } from '@/models/Marketeable';
import { Product } from '@/models/Product';

export type Endpoint = 'products' | 'combos';

type EndpointMap = {
  products: Product;
  combos: Combo;
};

export function useMarketeableList<T extends Endpoint>(endpoint: T, filters: MarketeableFilters = {}) {
  const { page = 1, pageSize = 10, sort = 'name', q, categoryId } = filters;

  return useQuery<PagedResult<EndpointMap[T]>, Error, PagedResult<Marketeable>>({
    queryKey: [endpoint, page, pageSize, sort, q, categoryId],
    queryFn: async (): Promise<PagedResult<EndpointMap[T]>> => {
      const params = new URLSearchParams({
        page: String(page - 1),
        size: String(pageSize),
        sortBy: sort.replace('-', ''),
        sortDir: sort.startsWith('-') ? 'desc' : 'asc',
      });

      if (q) params.append('name', q);
      if (categoryId !== undefined) params.set('categoryId', String(categoryId));

      const res = await fetch(`${BASE_API_URL}/${endpoint}/pageable?${params}`, {
        headers: { Accept: 'application/json' },
      });

      if (!res.ok) throw new Error('Error al obtener items');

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

export function useMarketeable<T extends Endpoint>(endpoint: T, id: number) {
  return useQuery<Marketeable | null, Error>({
    queryKey: [endpoint, id],
    queryFn: async (): Promise<Marketeable | null> => {
      const res = await fetch(`${BASE_API_URL}/${endpoint}/${id}`, {
        headers: { Accept: 'application/json' },
      });

      if (res.status === 404) return null;
      if (!res.ok) throw new Error('Error al obtener item');

      const json: EndpointMap[T] = await res.json();
      return toMarketeable(json);
    },
  });
}
