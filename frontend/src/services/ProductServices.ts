import { useMutation } from '@tanstack/react-query';

import { BASE_API_URL } from '@/config/app-query-client.ts';
import { AddProductRequest, ApiResponseSchema } from '@/models/ProductsAdmin.ts';

import { P } from '../mocks/Products.ts';
import type { PagedResult, Product, ProductFilters } from '../models/Product';

function delay(ms = 300) {
  return new Promise((res) => setTimeout(res, ms));
}

export async function listProducts(filters: ProductFilters = {}): Promise<PagedResult<Product>> {
  await delay();

  const { q, category, sort = 'name', page = 1, pageSize = 12 } = filters;

  let data = [...P];

  if (q?.trim()) {
    const needle = q.trim().toLowerCase();
    data = data.filter(
      (p) =>
        p.name.toLowerCase().includes(needle) ||
        p.description?.toLowerCase().includes(needle) ||
        p.category.toLowerCase().includes(needle),
    );
  }

  if (category) data = data.filter((p) => p.category === category);

  // sort
  data.sort((a, b) => {
    switch (sort) {
      case 'price':
        return a.price - b.price;
      case '-price':
        return b.price - a.price;
      case '-name':
        return b.name.localeCompare(a.name);
      case 'name':
      default:
        return a.name.localeCompare(b.name);
    }
  });

  const total = data.length;
  const start = (page - 1) * pageSize;
  const items = data.slice(start, start + pageSize);
  return { items, total, page, pageSize };
}

export async function getProduct(id: number) {
  await delay();
  return P.find((p) => p.id === id);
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
