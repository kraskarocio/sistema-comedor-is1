import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import { Combo, ComboCreate, ComboDelete, ComboPagedResult, ComboSchema, ComboUpdate } from '@/models/Combo';

import { useHandleResponse } from './TokenContext';
import { api } from './apiAdmin';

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

  return useQuery<ComboPagedResult>({
    queryKey: ['combos', page, size, sortBy, sortDir, name ?? null],
    queryFn: async () => {
      const response = await api({
        method: 'GET',
        endpoint: `${COMBO_ENDPOINT}/pageable`,
        queryParams: { page, size, sortBy, sortDir, name },
      });

      return handleResponse(response, (json: any) => ({
        content: ComboSchema.array().parse(json.content),
        totalCombos: json.totalCombos,
        totalPages: json.totalPages,
        number: json.number,
        size: json.size,
      }));
    },
  });
}

/**
 * Hook to search combos by name.
 */
export function useComboSearchByName(name: string): UseQueryResult<Combo[]> {
  const handleResponse = useHandleResponse();

  return useQuery<Combo[]>({
    queryKey: ['combos-search', name],
    queryFn: async () => {
      const response = await api({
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

  return useMutation<Combo, Error, ComboCreate>({
    mutationFn: async (data) => {
      const response = await api({
        method: 'POST',
        endpoint: COMBO_ENDPOINT,
        body: data,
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

  return useMutation<Combo, Error, ComboUpdate>({
    mutationFn: async (data) => {
      const response = await api({
        method: 'PATCH',
        endpoint: `${COMBO_ENDPOINT}/${data.id}`,
        body: data,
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

  return useMutation<void, Error, ComboDelete>({
    mutationFn: async (data) => {
      const response = await api({
        method: 'DELETE',
        endpoint: `${COMBO_ENDPOINT}/${data.id}`,
      });

      return handleResponse(response, () => undefined);
    },
  });
}
