import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import {
  Category,
  CategoryCreate,
  CategoryDelete,
  CategoryPagedResult,
  CategoryPagedResultSchema,
  CategorySchema,
  CategoryUpdate,
} from '@/models/Category';

import useApi from '../hooks/useApi';
import { useHandleResponse } from './TokenContext';

const CATEGORY_ENDPOINT = '/category';
const NUMBER_CATEGORIES_PER_PAGE = 10;

export function useCategoryCreate(): UseMutationResult<Category, Error, CategoryCreate> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<Category, Error, CategoryCreate>({
    mutationFn: async (data) => {
      const response = await callApi({
        method: 'POST',
        endpoint: CATEGORY_ENDPOINT,
        body: data,
        needAuth: true, 
      });

      return handleResponse(response, (json) => CategorySchema.parse(json));
    },
  });
}

export function usePaginatedCategories(
  page = 0,
  size = NUMBER_CATEGORIES_PER_PAGE,
  sortBy = 'name',
  sortDir: 'asc' | 'desc' = 'asc',
  name?: string,
): UseQueryResult<CategoryPagedResult> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<CategoryPagedResult>({
    queryKey: ['products', page, size, sortBy, sortDir, name ?? null],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: `${CATEGORY_ENDPOINT}/pageable`,
        queryParams: { page, size, sortBy, sortDir, name },
      });

      return handleResponse(response, (json: unknown) => CategoryPagedResultSchema.parse(json));
    },
  });
}

export function useAllCategories(): UseQueryResult<Category[]> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<Category[]>({
    queryKey: ['categories-all'],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: CATEGORY_ENDPOINT,
      });

      return handleResponse(response, (json) => CategorySchema.array().parse(json));
    },
  });
}

export function useCategoryById(id: number): UseQueryResult<Category> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<Category>({
    queryKey: ['category', id],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: `${CATEGORY_ENDPOINT}/${id}`,
      });

      return handleResponse(response, (json) => CategorySchema.parse(json));
    },
    enabled: !!id,
  });
}

export function useCategoryUpdate(): UseMutationResult<Category, Error, CategoryUpdate> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<Category, Error, CategoryUpdate>({
    mutationFn: async (data) => {
      const response = await callApi({
        method: 'PATCH',
        endpoint: `${CATEGORY_ENDPOINT}/${data.id}`,
        body: data,
        needAuth: true,   
      });

      return handleResponse(response, (json) => CategorySchema.parse(json));
    },
  });
}

export function useCategoryDelete(): UseMutationResult<Category, Error, CategoryDelete> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<Category, Error, CategoryDelete>({
    mutationFn: async ({ id }) => {
      const response = await callApi({
        method: 'DELETE',
        endpoint: `${CATEGORY_ENDPOINT}/${id}`,
        needAuth: true,  
      });

      return handleResponse(response, (json) => CategorySchema.parse(json));
    },
  });
}
