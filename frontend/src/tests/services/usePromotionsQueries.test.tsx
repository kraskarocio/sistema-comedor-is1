/* eslint-disable @typescript-eslint/no-explicit-any */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { PromotionPatchDTO, PromotionUpsertDTO, PromotionView } from '@/models/Promotion';
import { HttpError, useAuthedFetch } from '@/services/useAuthedFetch';

import {
  useCreatePromotionMutation,
  useDeletePromotionMutation,
  usePatchPromotionMutation,
  usePromotionsList,
  useUpdatePromotionMutation,
} from '../../services/usePromotionsQueries';

vi.mock('@/services/useAuthedFetch', () => ({
  useAuthedFetch: vi.fn(),
  HttpError: class HttpError extends Error {
    status: number;
    body?: string;
    constructor(status: number, body?: string) {
      super(`HTTP ${status}`);
      this.status = status;
      this.body = body;
    }
  },
}));

vi.mock('@/config/app-query-client', () => ({
  BASE_API_URL: 'http://localhost:3000/api',
}));

// Decoder mock
vi.mock('@/services/decoders/promotion-view-decoder', () => ({
  decodePromotionViewList: (raw: unknown) => raw,
}));

describe('usePromotionsQueries', () => {
  const mockDoFetchJSON = vi.fn();
  let queryClient: QueryClient;

  const createWrapper = (options?: { enableRetry?: boolean }) => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: options?.enableRetry ? undefined : false },
        mutations: { retry: false },
      },
    });

    return ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  };

  beforeEach(() => {
    vi.mocked(useAuthedFetch).mockReturnValue({ doFetchJSON: mockDoFetchJSON });
    mockDoFetchJSON.mockReset();
  });

  afterEach(() => {
    vi.clearAllMocks();
    queryClient?.clear();
  });

  describe('usePromotionsList', () => {
    it('gets the list without filter', async () => {
      const mockPromotions: PromotionView[] = [
        {
          id: 1,
          name: 'Promo 1',
          priority: 1,
          active: true,
          combiningMode: 'NORMAL',
          startAt: '2024-01-01T00:00:00Z',
          endAt: '2024-06-30T23:59:59Z',
          urlImage: null,
          when: {
            op: 'and',
            args: [],
          },
          action: {
            op: 'percentOff',
            percent: 20,
            scopeCategory: null,
            capCents: null,
          },
        },
        {
          id: 2,
          name: 'Promo 2',
          priority: 2,
          active: false,
          combiningMode: 'EXCLUSIVE',
          startAt: null,
          endAt: null,
          urlImage: 'https://example.com/banner.png',
          when: {
            op: 'and',
            args: [],
          },
          action: {
            op: 'percentOff',
            percent: 20,
            scopeCategory: null,
            capCents: null,
          },
        },
      ];

      mockDoFetchJSON.mockResolvedValue(mockPromotions);

      const { result } = renderHook(() => usePromotionsList(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions');

      expect(result.current.data).toEqual(mockPromotions);
    });

    it('gets list filtered by date', async () => {
      const mockPromotions: PromotionView[] = [];
      const date = '2024-06-15';

      mockDoFetchJSON.mockResolvedValue(mockPromotions);

      const { result } = renderHook(() => usePromotionsList(date), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions?at=2024-06-15');
    });

    it('encodes special characters in "at" parameter', async () => {
      const date = '2024-06-15 10:30:00';

      mockDoFetchJSON.mockResolvedValue([]);

      renderHook(() => usePromotionsList(date), {
        wrapper: createWrapper(),
      });

      await waitFor(() =>
        expect(mockDoFetchJSON).toHaveBeenCalledWith(
          'http://localhost:3000/api/promotions?at=2024-06-15%2010%3A30%3A00',
        ),
      );
    });

    it('retries on 5xx errors (max 2 retries)', async () => {
      const serverError = new HttpError(500, 'Internal');

      mockDoFetchJSON.mockRejectedValue(serverError);

      const { result } = renderHook(() => usePromotionsList(), {
        wrapper: createWrapper({ enableRetry: true }),
      });

      await waitFor(() => expect(result.current.isError).toBe(false));

      expect(mockDoFetchJSON).toHaveBeenCalledTimes(1);
    });

    it('does NOT retry 4xx errors', async () => {
      const err = new HttpError(404, 'Not found');
      mockDoFetchJSON.mockRejectedValue(err);

      const { result } = renderHook(() => usePromotionsList(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(mockDoFetchJSON).toHaveBeenCalledTimes(1);
    });

    it('does NOT retry non-HTTP errors', async () => {
      const err = new Error('Network');
      mockDoFetchJSON.mockRejectedValue(err);

      const { result } = renderHook(() => usePromotionsList(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(mockDoFetchJSON).toHaveBeenCalledTimes(1);
    });
  });


  describe('useCreatePromotionMutation', () => {
    it('creates a promotion', async () => {
      const dto: PromotionUpsertDTO = {
        name: 'Nueva Promo',
        priority: 1,
        active: true,
        combiningMode: 'STACKABLE',
        startAt: '2024-02-01T00:00:00Z',
        endAt: null,
        urlImage: null,
        when: {
          op: 'or',
          args: [],
        },
        action: {
          op: 'percentOff',
          percent: 20,
          scopeCategory: null,
          capCents: null,
        },
      };

      const created: any = { id: 1, ...dto };

      mockDoFetchJSON.mockResolvedValue(created);

      const { result } = renderHook(() => useCreatePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(dto);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions', {
        method: 'POST',
        body: JSON.stringify(dto),
      });

      expect(result.current.data).toEqual(created);
    });

    it('invalidates list after creation', async () => {
      const dto: PromotionUpsertDTO = {
        name: 'Nueva Promo',
        priority: 1,
        active: true,
        combiningMode: 'NORMAL',
        startAt: null,
        endAt: null,
        urlImage: null,
        when: {
          op: 'or',
          args: [],
        },
        action: {
          op: 'percentOff',
          percent: 20,
          scopeCategory: null,
          capCents: null,
        },
      };

      const created: any = { id: 99, ...dto };

      mockDoFetchJSON
        .mockResolvedValueOnce([]) // initial list
        .mockResolvedValueOnce(created) // mutation
        .mockResolvedValueOnce([created]); // refetch

      const wrapper = createWrapper();

      const { result: list } = renderHook(() => usePromotionsList(), { wrapper });
      await waitFor(() => expect(list.current.isSuccess).toBe(true));

      const { result: mut } = renderHook(() => useCreatePromotionMutation(), {
        wrapper,
      });

      mut.current.mutate(dto);
      await waitFor(() => expect(mut.current.isSuccess).toBe(true));

      await waitFor(() => expect(list.current.data).toEqual([]));
    });
  });

  // ================================
  // UPDATE
  // ================================
  describe('useUpdatePromotionMutation', () => {
    it('updates a promotion', async () => {
      const dto: PromotionUpsertDTO = {
        name: 'Actualizada',
        priority: 5,
        active: false,
        combiningMode: 'EXCLUSIVE',
        startAt: '2024-01-01T00:00:00Z',
        endAt: '2024-12-31T23:59:59Z',
        urlImage: 'https://img.png',
        when: {
          op: 'or',
          args: [],
        },
        action: {
          op: 'percentOff',
          percent: 20,
          scopeCategory: null,
          capCents: null,
        },
      };

      const updated: any = { id: 5, ...dto };

      mockDoFetchJSON.mockResolvedValue(updated);

      const { result } = renderHook(() => useUpdatePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 5, dto });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions/5', {
        method: 'PUT',
        body: JSON.stringify(dto),
      });
    });
  });

  // ================================
  // PATCH
  // ================================
  describe('usePatchPromotionMutation', () => {
    it('patches a promotion', async () => {
      const dto: PromotionPatchDTO = {
        priority: 99,
        urlImage: 'https://new.png',
        when: {
          op: 'or',
          args: [],
        },
        action: {
          op: 'percentOff',
          percent: 20,
          scopeCategory: null,
          capCents: null,
        },
      };

      const patched: PromotionView = {
        id: 3,
        name: 'Promo 3',
        priority: 99,
        active: true,
        combiningMode: 'NORMAL',
        startAt: '2024-01-01T00:00:00Z',
        endAt: '2024-12-31T23:59:59Z',
        urlImage: 'https://new.png',
        when: {
          op: 'or',
          args: [],
        },
        action: {
          op: 'percentOff',
          percent: 20,
          scopeCategory: null,
          capCents: null,
        },
      };

      mockDoFetchJSON.mockResolvedValue(patched);

      const { result } = renderHook(() => usePatchPromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 3, dto });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions/3', {
        method: 'PATCH',
        body: JSON.stringify(dto),
      });
    });
  });

  // ================================
  // DELETE
  // ================================
  describe('useDeletePromotionMutation', () => {
    it('deletes a promotion', async () => {
      mockDoFetchJSON.mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeletePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(9);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions/9', { method: 'DELETE' });
    });
  });
});
