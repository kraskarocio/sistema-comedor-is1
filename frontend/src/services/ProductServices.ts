import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import {
  Product,
  ProductCreate,
  ProductDelete,
  ProductPagedResult,
  ProductSchema,
  ProductUpdate,
} from '@/models/Product';

import { useHandleResponse } from './TokenContext';
import { api } from './apiAdmin';

const NUMBER_PRODUCTS_PER_PAGE = 10;
const PRODUCT_ENDPOINT = '/products';

/**
 * Hook to fetch all products (no pagination).
 *
 * @returns React Query result with the full list of products.
 */
export function useAllProducts(): UseQueryResult<Product[]> {
  const handleResponse = useHandleResponse();

  return useQuery<Product[]>({
    queryKey: ['products-all'],
    queryFn: async () => {
      const response = await api({
        method: 'GET',
        endpoint: PRODUCT_ENDPOINT,
      });

      return handleResponse(response, (json) => ProductSchema.array().parse(json));
    },
  });
}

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
export function usePaginatedProducts(
  page = 0,
  size = NUMBER_PRODUCTS_PER_PAGE,
  sortBy = 'name',
  sortDir: 'asc' | 'desc' = 'asc',
  name?: string,
): UseQueryResult<ProductPagedResult> {
  const handleResponse = useHandleResponse();

  return useQuery<ProductPagedResult>({
    queryKey: ['products', page, size, sortBy, sortDir, name ?? null],
    queryFn: async () => {
      const response = await api({
        method: 'GET',
        endpoint: `${PRODUCT_ENDPOINT}/pageable`,
        queryParams: { page, size, sortBy, sortDir, name },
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
  const handleResponse = useHandleResponse();

  return useQuery<Product[]>({
    queryKey: ['products-search', name],
    queryFn: async () => {
      const response = await api({
        method: 'GET',
        endpoint: PRODUCT_ENDPOINT,
        queryParams: { name },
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
  const handleResponse = useHandleResponse();

  return useMutation<Product, Error, ProductCreate>({
    mutationFn: async (data) => {
      const response = await api({
        method: 'POST',
        endpoint: PRODUCT_ENDPOINT,
        body: data,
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
  const handleResponse = useHandleResponse();

  return useMutation<Product, Error, ProductUpdate>({
    mutationFn: async (data) => {
      const response = await api({
        method: 'PATCH',
        endpoint: `${PRODUCT_ENDPOINT}/${data.id}`,
        body: data,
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
  const handleResponse = useHandleResponse();

  return useMutation<void, Error, ProductDelete>({
    mutationFn: async (data) => {
      const response = await api({
        method: 'DELETE',
        endpoint: `${PRODUCT_ENDPOINT}/${data.id}`,
      });

      return handleResponse(response, () => undefined);
    },
  });
}
