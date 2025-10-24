import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import { BASE_API_URL } from '@/config/app-query-client';
import {
  Product,
  ProductCreate,
  ProductDelete,
  ProductPagedResult,
  ProductSchema,
  ProductUpdate,
} from '@/models/Product';

import { useAccessTokenGetter, useHandleResponse } from './TokenContext';

const NUMBER_PRODUCTS_PER_PAGE = 10;

/**
 * Hook to fetch paginated and sorted products.
 *
 * @param page Page number (0-indexed).
 * @param size Number of items per page.
 * @param sortBy Field to sort by.
 * @param sortDir Sorting direction ("asc" or "desc").
 * @param name Optional ingredient name to filter by.
 * @returns React Query result with paginated ingredients.
 */
export function usePaginatedIngredients(
  page: number = 0,
  size: number = NUMBER_PRODUCTS_PER_PAGE,
  sortBy: string = 'name',
  sortDir: 'asc' | 'desc' = 'asc',
  name?: string,
): UseQueryResult<ProductPagedResult> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<ProductPagedResult>({
    queryKey: ['products', page, size, sortBy, sortDir, name ?? null],
    queryFn: async (): Promise<ProductPagedResult> => {
      const queryParams = new URLSearchParams({
        page: String(page),
        size: String(size),
        sortBy,
        sortDir,
      });
      if (name) queryParams.append('name', name);

      const response = await fetch(`${BASE_API_URL}/products/pageable?${queryParams.toString()}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${await getAccessToken()}`,
        },
      });

      return handleResponse(response, (json: any) => ({
        content: ProductSchema.array().parse(json.content),
        totalProducts: json.totalIngredients,
        totalPages: json.totalPages,
        number: json.number,
        size: json.size,
      }));
    },
  });
}

/**
 * Hook to search ingredients by name.
 *
 * @param name Name of the ingredient to search for.
 * @returns React Query result with the list of matching ingredients.
 */
export function useProductSearchByName(name: string): UseQueryResult<Product[]> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<Product[]>({
    queryKey: ['products-search', name],
    queryFn: async (): Promise<Product[]> => {
      const token = await getAccessToken();
      const queryParams = new URLSearchParams();
      if (name) queryParams.append('name', name);

      const response = await fetch(`${BASE_API_URL}/products?${queryParams.toString()}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      return handleResponse(response, (json) => ProductSchema.array().parse(json));
    },
    enabled: Boolean(name),
  });
}

/**
 * Hook to create a new product.
 *
 * @returns React Query mutation to create a product.
 */
export function useProductCreate(): UseMutationResult<Product, Error, ProductCreate> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<Product, Error, ProductCreate>({
    mutationFn: async (data: ProductCreate) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/products`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return handleResponse(response, (json) => ProductSchema.parse(json));
    },
  });
}

/**
 * Hook to update an existing product.
 *
 * @returns React Query mutation to update a product.
 */
export function useProductUpdate(): UseMutationResult<Product, Error, ProductUpdate> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<Product, Error, ProductUpdate>({
    mutationFn: async (data: ProductUpdate) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/products/${data.id}`, {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return handleResponse(response, (json) => ProductSchema.parse(json));
    },
  });
}

/**
 * Hook to delete a product.
 *
 * @returns React Query mutation to delete a product.
 */
export function useProductDelete(): UseMutationResult<void, Error, ProductDelete> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<void, Error, ProductDelete>({
    mutationFn: async (data: ProductDelete) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/products/${data.id}`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      return handleResponse(response, () => undefined);
    },
  });
}

async function api(method: 'PUT' | 'POST', endpoint: string) {
  const getAccessToken = useAccessTokenGetter();
  const token = await getAccessToken();
  const response = await fetch(BASE_API_URL + endpoint, {
    method,
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  return response;
}
