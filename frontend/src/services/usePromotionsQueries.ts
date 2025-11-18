import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { BASE_API_URL } from '@/config/app-query-client';
import type { PromotionPatchDTO, PromotionUpsertDTO, PromotionView } from '@/models/Promotion';
import { decodePromotionViewList } from '@/services/decoders/promotion-view-decoder';
import { HttpError, useAuthedFetch } from '@/services/useAuthedFetch';
import { useHandleResponse } from './TokenContext';
import useApi from '@/hooks/useApi';

const join = (base: string, path: string) => `${(base ?? '/api').replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
const BASE = join(BASE_API_URL ?? '/api', '/promotions');

const isHttpError = (e: unknown): e is HttpError => typeof (e as HttpError)?.status === 'number';

export function usePromotionsList(at?: string) {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();


  return useQuery<PromotionView[]>({
    queryKey: ['promotions', 'list', { at }],
    queryFn: async (): Promise<PromotionView[]> => {
      const response = await callApi({
        method: 'GET',
        endpoint: `${BASE}`,
        queryParams: at ? { at: encodeURIComponent(at) } : undefined,
      });
      return handleResponse(response, (json: unknown) => decodePromotionViewList(json));
    },
    staleTime: 30_000,
    retry: (count, err: unknown) => isHttpError(err) && err.status >= 500 && count < 2,
  });
}

export function useCreatePromotionMutation() {
  const { doFetchJSON } = useAuthedFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: PromotionUpsertDTO) =>
      doFetchJSON<PromotionView>(BASE, { method: 'POST', body: JSON.stringify(dto) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['promotions', 'list'] }),
  });
}

export function useUpdatePromotionMutation() {
  const { doFetchJSON } = useAuthedFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: PromotionUpsertDTO }) =>
      doFetchJSON<PromotionView>(`${BASE}/${id}`, { method: 'PUT', body: JSON.stringify(dto) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['promotions', 'list'] }),
  });
}

export function usePatchPromotionMutation() {
  const { doFetchJSON } = useAuthedFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: PromotionPatchDTO }) =>
      doFetchJSON<PromotionView>(`${BASE}/${id}`, { method: 'PATCH', body: JSON.stringify(dto) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['promotions', 'list'] }),
  });
}

export function useDeletePromotionMutation() {
  const { doFetchJSON } = useAuthedFetch();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => doFetchJSON<void>(`${BASE}/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['promotions', 'list'] }),
  });
}
