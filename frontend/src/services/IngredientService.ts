import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import { BASE_API_URL } from '@/config/app-query-client';
import {
  Ingredient,
  IngredientCreate,
  IngredientDelete,
  IngredientPagedResult,
  IngredientSchema,
  IngredientUpdate,
} from '@/models/Ingredients.ts';

import { useAccessTokenGetter, useHandleResponse } from './TokenContext';

const NUMB_INGREDIENTS_PER_PAGE = 10;

/**
 * Hook to fetch all ingredients (no pagination).
 *
 * @returns React Query result with the full list of ingredients.
 */
export function useAllIngredients(): UseQueryResult<Ingredient[]> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<Ingredient[]>({
    queryKey: ['ingredients-all'],
    queryFn: async (): Promise<Ingredient[]> => {
      const token = await getAccessToken();

      const response = await fetch(`${BASE_API_URL}/ingredients`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      return handleResponse(response, (json) => IngredientSchema.array().parse(json));
    },
  });
}

/**
 * Hook to fetch paginated and sorted ingredients.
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
  size: number = NUMB_INGREDIENTS_PER_PAGE,
  sortBy: string = 'name',
  sortDir: 'asc' | 'desc' = 'asc',
  name?: string,
): UseQueryResult<IngredientPagedResult> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<IngredientPagedResult>({
    queryKey: ['ingredients', page, size, sortBy, sortDir, name ?? null],
    queryFn: async (): Promise<IngredientPagedResult> => {
      const queryParams = new URLSearchParams({
        page: String(page),
        size: String(size),
        sortBy,
        sortDir,
      });
      if (name) queryParams.append('name', name);

      const response = await fetch(`${BASE_API_URL}/ingredients/paginable?${queryParams.toString()}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${await getAccessToken()}`,
        },
      });

      return handleResponse(response, (json: any) => ({
        content: IngredientSchema.array().parse(json.content),
        totalIngredients: json.totalIngredients,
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
export function useIngredientSearchByName(name: string): UseQueryResult<Ingredient[]> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<Ingredient[]>({
    queryKey: ['ingredients-search', name],
    queryFn: async (): Promise<Ingredient[]> => {
      const token = await getAccessToken();
      const queryParams = new URLSearchParams();
      if (name) queryParams.append('name', name);

      const response = await fetch(`${BASE_API_URL}/ingredients?${queryParams.toString()}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      return handleResponse(response, (json) => IngredientSchema.array().parse(json));
    },
    enabled: Boolean(name),
  });
}

/**
 * Hook to create a new ingredient.
 *
 * @returns React Query mutation to create an ingredient.
 */
export function useIngredientCreate(): UseMutationResult<Ingredient, Error, IngredientCreate> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<Ingredient, Error, IngredientCreate>({
    mutationFn: async (data: IngredientCreate) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/ingredients`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return handleResponse(response, (json) => IngredientSchema.parse(json));
    },
  });
}

/**
 * Hook to update an existing ingredient.
 *
 * @returns React Query mutation to update an ingredient.
 */
export function useIngredientUpdate(): UseMutationResult<Ingredient, Error, IngredientUpdate> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<Ingredient, Error, IngredientUpdate>({
    mutationFn: async (data: IngredientUpdate) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/ingredients/${data.id}`, {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return handleResponse(response, (json) => IngredientSchema.parse(json));
    },
  });
}

/**
 * Hook to delete an ingredient.
 *
 * @returns React Query mutation to delete an ingredient.
 */
export function useIngredientDelete(): UseMutationResult<void, Error, IngredientDelete> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<void, Error, IngredientDelete>({
    mutationFn: async (data: IngredientDelete) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/ingredients/${data.id}`, {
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
