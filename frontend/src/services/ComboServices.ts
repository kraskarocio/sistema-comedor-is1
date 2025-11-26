import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import {
  Combo,
  ComboCreate,
  ComboDelete,
  ComboPagedResult,
  ComboPagedResultSchema,
  ComboSchema,
  ComboUpdate,
} from '@/models/Combo';

import useApi from '../hooks/useApi';
import { useHandleResponse } from './TokenContext';

const NUMBER_COMBOS_PER_PAGE = 10;
const COMBO_ENDPOINT = '/combos';

/**
 * Hook to fetch paginated and sorted combos.
 */
export function usePaginatedCombos(
  page = 0,
  size = NUMBER_COMBOS_PER_PAGE,
  sortBy = 'name',
  sortDir: 'asc' | 'desc' = 'asc',
  name?: string,
): UseQueryResult<ComboPagedResult> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<ComboPagedResult>({
    queryKey: ['combos', page, size, sortBy, sortDir, name ?? null],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: `${COMBO_ENDPOINT}/pageable`,
        queryParams: { page, size, sortBy, sortDir, name },
      });

      return handleResponse(response, (json: unknown) => ComboPagedResultSchema.parse(json));
    },
  });
}

/**
 * Hook to search combos by name.
 */
export function useComboSearchByName(name: string): UseQueryResult<Combo[]> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<Combo[]>({
    queryKey: ['combos-search', name],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: COMBO_ENDPOINT,
        queryParams: { name },
      });

      return handleResponse(response, (json) => ComboSchema.array().parse(json));
    },
    enabled: Boolean(name),
  });
}

/**
 * Hook to create a new combo.
 */
export function useComboCreate(): UseMutationResult<Combo, Error, ComboCreate> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<Combo, Error, ComboCreate>({
    mutationFn: async (data) => {
      const response = await callApi({
        method: 'POST',
        endpoint: COMBO_ENDPOINT,
        body: data,
        needAuth: true,
      });

      return handleResponse(response, (json) => ComboSchema.parse(json));
    },
  });
}

/**
 * Hook to update an existing combo.
 */
export function useComboUpdate(): UseMutationResult<Combo, Error, ComboUpdate> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<Combo, Error, ComboUpdate>({
    mutationFn: async (data) => {
      const response = await callApi({
        method: 'PATCH',
        endpoint: `${COMBO_ENDPOINT}/${data.id}`,
        body: data,
        needAuth: true,
      });

      return handleResponse(response, (json) => ComboSchema.parse(json));
    },
  });
}

/**
 * Hook to delete a combo.
 */
export function useComboDelete(): UseMutationResult<void, Error, ComboDelete> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<void, Error, ComboDelete>({
    mutationFn: async (data) => {
      const response = await callApi({
        method: 'DELETE',
        endpoint: `${COMBO_ENDPOINT}/${data.id}`,
        needAuth: true,
      });

      return handleResponse(response, () => undefined);
    },
  });
}
