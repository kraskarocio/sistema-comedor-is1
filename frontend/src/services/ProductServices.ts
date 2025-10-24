import { useMutation } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';

import { BASE_API_URL } from '@/config/app-query-client';
import type { PagedResult, Product, ProductFilters } from '@/models/Product.ts';
import { AddProductRequest, ApiResponseSchema } from '@/models/ProductsAdmin';

export async function listProducts(filters: ProductFilters = {}): Promise<PagedResult<Product>> {
  // TODO: add token
  const {
    q,
    sort = 'name',
    page = 1,
    pageSize = 12,
    /*category*/
  } = filters;

  const params = new URLSearchParams({
    page: String(page - 1),
    size: String(pageSize),
    sortBy: sort.replace('-', ''),
    sortDir: sort.startsWith('-') ? 'desc' : 'asc',
  });

  if (q) params.append('name', q);

  const response = await fetch(`${BASE_API_URL}/products/pageable?${params.toString()}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error('Error al obtener los productos paginados');
  }

  const json = await response.json();

  return {
    items: json.content,
    total: json.totalElements,
    page: json.number + 1,
    pageSize: json.size,
  };
}

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: () => listProducts(filters),
  });
}

/**
 * Obtiene un producto por su ID.
 */
export async function getProduct(id: number): Promise<Product | null> {
  const response = await fetch(`${BASE_API_URL}/products/${id}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Error al obtener el producto');

  return await response.json();
}

export function useAddProducts() {
  return useMutation({
    mutationFn: async (req: AddProductRequest) => {
      const response = await api('POST', '/products', req);
      return response;
    },
  });
}

// TODO: edit
export function useEditProduct() {
  return useMutation({
    mutationFn: async (req: AddProductRequest) => {
      const response = await api('POST', '/products', req);
      return response;
    },
  });
}

async function api(method: 'PUT' | 'POST', endpoint: string, data: object) {
  const response = await fetch(BASE_API_URL + endpoint, {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (response.ok) {
    return ApiResponseSchema.parse(await response.json());
  } else {
    const errorText = await response.text();
    throw new Error(`Error add product with status ${response.status}: ${errorText}`);
  }
}
