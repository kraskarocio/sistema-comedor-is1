import { useMutation } from '@tanstack/react-query';

import { BASE_API_URL } from '@/config/app-query-client';
import type { ProductDTO } from '@/models/ProductDTO.ts';
import { AddProductRequest, ApiResponseSchema } from '@/models/ProductsAdmin';

/**
 * Obtiene un producto por su ID.
 */
export async function getProduct(id: number): Promise<ProductDTO | null> {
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
