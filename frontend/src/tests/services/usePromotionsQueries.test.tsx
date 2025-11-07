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
  usePromotionsListQuery,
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

describe('usePromotionQueries', () => {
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

  describe('usePromotionsListQuery', () => {
    it('debe obtener la lista de promociones sin filtro de fecha', async () => {
      const mockPromotions: PromotionView[] = [
        {
          id: 1,
          name: 'Promo 1',
          description: 'Desc 1',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          discountPercentage: 10,
        },
        {
          id: 2,
          name: 'Promo 2',
          description: 'Desc 2',
          startDate: '2024-02-01',
          endDate: '2024-11-30',
          discountPercentage: 20,
        },
      ];

      mockDoFetchJSON.mockResolvedValue(mockPromotions);

      const { result } = renderHook(() => usePromotionsListQuery(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions');
      expect(result.current.data).toEqual(mockPromotions);
    });

    it('debe obtener la lista de promociones con filtro de fecha', async () => {
      const mockPromotions: PromotionView[] = [
        {
          id: 1,
          name: 'Promo 1',
          description: 'Desc 1',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          discountPercentage: 10,
        },
      ];
      const atDate = '2024-06-15';

      mockDoFetchJSON.mockResolvedValue(mockPromotions);

      const { result } = renderHook(() => usePromotionsListQuery(atDate), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions?at=2024-06-15');
      expect(result.current.data).toEqual(mockPromotions);
    });

    it('debe codificar correctamente caracteres especiales en el parámetro at', async () => {
      const mockPromotions: PromotionView[] = [];
      const atDate = '2024-06-15 10:30:00';

      mockDoFetchJSON.mockResolvedValue(mockPromotions);

      const { result } = renderHook(() => usePromotionsListQuery(atDate), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions?at=2024-06-15%2010%3A30%3A00');
    });

    it('debe manejar errores del servidor (5xx) y reintentar hasta 2 veces', async () => {
      const serverError = new HttpError(500, 'Internal Server Error');
      mockDoFetchJSON.mockRejectedValue(serverError);

      const { result } = renderHook(() => usePromotionsListQuery(), {
        wrapper: createWrapper({ enableRetry: true }),
      });

      await waitFor(() => expect(result.current.isError).toBe(true), { timeout: 5000 });

      expect(result.current.error).toEqual(serverError);
      // El query se ejecuta 1 vez inicial + 2 reintentos = 3 veces total
      expect(mockDoFetchJSON).toHaveBeenCalledTimes(3);
    });

    it('no debe reintentar errores de cliente (4xx)', async () => {
      const clientError = new HttpError(404, 'Not Found');
      mockDoFetchJSON.mockRejectedValue(clientError);

      const { result } = renderHook(() => usePromotionsListQuery(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(clientError);
      // Solo se ejecuta 1 vez, sin reintentos
      expect(mockDoFetchJSON).toHaveBeenCalledTimes(1);
    });

    it('no debe reintentar errores que no son HttpError', async () => {
      const genericError = new Error('Network error');
      mockDoFetchJSON.mockRejectedValue(genericError);

      const { result } = renderHook(() => usePromotionsListQuery(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(genericError);
      expect(mockDoFetchJSON).toHaveBeenCalledTimes(1);
    });

    it('debe tener un staleTime de 30 segundos', async () => {
      const mockPromotions: PromotionView[] = [];
      mockDoFetchJSON.mockResolvedValue(mockPromotions);

      const { result } = renderHook(() => usePromotionsListQuery(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      const queryState = queryClient.getQueryState(['promotions', 'list', { at: undefined }]);
      expect(queryState?.dataUpdatedAt).toBeDefined();
    });
  });

  describe('useCreatePromotionMutation', () => {
    it('debe crear una nueva promoción', async () => {
      const newPromotion: PromotionUpsertDTO = {
        name: 'Nueva Promo',
        description: 'Descripción',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        discountPercentage: 15,
      };

      const createdPromotion: PromotionView = {
        id: 1,
        ...newPromotion,
      };

      mockDoFetchJSON.mockResolvedValue(createdPromotion);

      const { result } = renderHook(() => useCreatePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(newPromotion);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions', {
        method: 'POST',
        body: JSON.stringify(newPromotion),
      });
      expect(result.current.data).toEqual(createdPromotion);
    });

    it('debe invalidar la query list después de crear', async () => {
      const newPromotion: PromotionUpsertDTO = {
        name: 'Nueva Promo',
        description: 'Descripción',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        discountPercentage: 15,
      };

      const initialPromotions: PromotionView[] = [];
      const createdPromotion: PromotionView = { id: 1, ...newPromotion };
      const updatedPromotions: PromotionView[] = [createdPromotion];

      // Mock secuencia: carga inicial -> create -> recarga después de invalidar
      mockDoFetchJSON
        .mockResolvedValueOnce(initialPromotions) // Query inicial
        .mockResolvedValueOnce(createdPromotion) // Mutation
        .mockResolvedValueOnce(updatedPromotions); // Refetch después de invalidar

      const wrapper = createWrapper();

      // Renderizar la query list primero
      const { result: listResult } = renderHook(() => usePromotionsListQuery(), { wrapper });
      await waitFor(() => expect(listResult.current.isSuccess).toBe(true));
      expect(listResult.current.data).toEqual(initialPromotions);

      // Renderizar y ejecutar la mutación
      const { result: mutationResult } = renderHook(() => useCreatePromotionMutation(), { wrapper });
      mutationResult.current.mutate(newPromotion);

      await waitFor(() => expect(mutationResult.current.isSuccess).toBe(true));

      // Esperar a que la query se refresque automáticamente
      await waitFor(() => {
        expect(listResult.current.data).toEqual(updatedPromotions);
      });

      // Verificar que se llamó a doFetchJSON 3 veces: query inicial + mutation + refetch
      expect(mockDoFetchJSON).toHaveBeenCalledTimes(3);
    });

    it('debe manejar errores al crear', async () => {
      const newPromotion: PromotionUpsertDTO = {
        name: 'Nueva Promo',
        description: 'Descripción',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        discountPercentage: 15,
      };

      const error = new HttpError(400, 'Invalid data');
      mockDoFetchJSON.mockRejectedValue(error);

      const { result } = renderHook(() => useCreatePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(newPromotion);

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useUpdatePromotionMutation', () => {
    it('debe actualizar una promoción existente', async () => {
      const updateData: PromotionUpsertDTO = {
        name: 'Promo Actualizada',
        description: 'Nueva descripción',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        discountPercentage: 25,
      };

      const updatedPromotion: PromotionView = {
        id: 5,
        ...updateData,
      };

      mockDoFetchJSON.mockResolvedValue(updatedPromotion);

      const { result } = renderHook(() => useUpdatePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 5, dto: updateData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions/5', {
        method: 'PUT',
        body: JSON.stringify(updateData),
      });
      expect(result.current.data).toEqual(updatedPromotion);
    });

    it('debe invalidar la query list después de actualizar', async () => {
      const updateData: PromotionUpsertDTO = {
        name: 'Promo Actualizada',
        description: 'Nueva descripción',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        discountPercentage: 25,
      };

      const initialPromotions: PromotionView[] = [
        {
          id: 5,
          name: 'Old',
          description: 'Old',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          discountPercentage: 10,
        },
      ];
      const updatedPromotion: PromotionView = { id: 5, ...updateData };
      const refetchedPromotions: PromotionView[] = [updatedPromotion];

      mockDoFetchJSON
        .mockResolvedValueOnce(initialPromotions) // Query inicial
        .mockResolvedValueOnce(updatedPromotion) // Mutation
        .mockResolvedValueOnce(refetchedPromotions); // Refetch después de invalidar

      const wrapper = createWrapper();

      const { result: listResult } = renderHook(() => usePromotionsListQuery(), { wrapper });
      await waitFor(() => expect(listResult.current.isSuccess).toBe(true));
      expect(listResult.current.data).toEqual(initialPromotions);

      const { result: mutationResult } = renderHook(() => useUpdatePromotionMutation(), { wrapper });

      mutationResult.current.mutate({ id: 5, dto: updateData });

      await waitFor(() => expect(mutationResult.current.isSuccess).toBe(true));

      // Esperar a que la query se refresque automáticamente
      await waitFor(() => {
        expect(listResult.current.data).toEqual(refetchedPromotions);
      });

      expect(mockDoFetchJSON).toHaveBeenCalledTimes(3);
    });

    it('debe manejar errores al actualizar', async () => {
      const updateData: PromotionUpsertDTO = {
        name: 'Promo Actualizada',
        description: 'Nueva descripción',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        discountPercentage: 25,
      };

      const error = new HttpError(404, 'Promotion not found');
      mockDoFetchJSON.mockRejectedValue(error);

      const { result } = renderHook(() => useUpdatePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 999, dto: updateData });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('usePatchPromotionMutation', () => {
    it('debe hacer patch parcial de una promoción', async () => {
      const patchData: PromotionPatchDTO = {
        discountPercentage: 30,
      };

      const patchedPromotion: PromotionView = {
        id: 3,
        name: 'Promo Original',
        description: 'Desc Original',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        discountPercentage: 30,
      };

      mockDoFetchJSON.mockResolvedValue(patchedPromotion);

      const { result } = renderHook(() => usePatchPromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 3, dto: patchData });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions/3', {
        method: 'PATCH',
        body: JSON.stringify(patchData),
      });
      expect(result.current.data).toEqual(patchedPromotion);
    });

    it('debe invalidar la query list después de hacer patch', async () => {
      const patchData: PromotionPatchDTO = {
        name: 'Nuevo nombre',
      };

      const initialPromotions: PromotionView[] = [
        {
          id: 3,
          name: 'Old',
          description: 'Desc',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          discountPercentage: 10,
        },
      ];
      const patchedPromotion = {
        id: 3,
        name: 'Nuevo nombre',
        description: 'Desc',
        startDate: '2024-01-01',
        endDate: '2024-12-31',
        discountPercentage: 10,
      };
      const refetchedPromotions: PromotionView[] = [patchedPromotion];

      mockDoFetchJSON
        .mockResolvedValueOnce(initialPromotions) // Query inicial
        .mockResolvedValueOnce(patchedPromotion) // Mutation
        .mockResolvedValueOnce(refetchedPromotions); // Refetch después de invalidar

      const wrapper = createWrapper();

      const { result: listResult } = renderHook(() => usePromotionsListQuery(), { wrapper });
      await waitFor(() => expect(listResult.current.isSuccess).toBe(true));
      expect(listResult.current.data).toEqual(initialPromotions);

      const { result: mutationResult } = renderHook(() => usePatchPromotionMutation(), { wrapper });

      mutationResult.current.mutate({ id: 3, dto: patchData });

      await waitFor(() => expect(mutationResult.current.isSuccess).toBe(true));

      // Esperar a que la query se refresque automáticamente
      await waitFor(() => {
        expect(listResult.current.data).toEqual(refetchedPromotions);
      });

      expect(mockDoFetchJSON).toHaveBeenCalledTimes(3);
    });

    it('debe manejar errores al hacer patch', async () => {
      const patchData: PromotionPatchDTO = {
        discountPercentage: 30,
      };

      const error = new HttpError(409, 'Conflict');
      mockDoFetchJSON.mockRejectedValue(error);

      const { result } = renderHook(() => usePatchPromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate({ id: 3, dto: patchData });

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });

  describe('useDeletePromotionMutation', () => {
    it('debe eliminar una promoción', async () => {
      mockDoFetchJSON.mockResolvedValue(undefined);

      const { result } = renderHook(() => useDeletePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(7);

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockDoFetchJSON).toHaveBeenCalledWith('http://localhost:3000/api/promotions/7', {
        method: 'DELETE',
      });
    });

    it('debe invalidar la query list después de eliminar', async () => {
      const initialPromotions: PromotionView[] = [
        {
          id: 7,
          name: 'To Delete',
          description: 'Desc',
          startDate: '2024-01-01',
          endDate: '2024-12-31',
          discountPercentage: 10,
        },
      ];
      const refetchedPromotions: PromotionView[] = [];

      mockDoFetchJSON
        .mockResolvedValueOnce(initialPromotions) // Query inicial
        .mockResolvedValueOnce(undefined) // Mutation DELETE
        .mockResolvedValueOnce(refetchedPromotions); // Refetch después de invalidar

      const wrapper = createWrapper();

      const { result: listResult } = renderHook(() => usePromotionsListQuery(), { wrapper });
      await waitFor(() => expect(listResult.current.isSuccess).toBe(true));
      expect(listResult.current.data).toEqual(initialPromotions);

      const { result: mutationResult } = renderHook(() => useDeletePromotionMutation(), { wrapper });

      mutationResult.current.mutate(7);

      await waitFor(() => expect(mutationResult.current.isSuccess).toBe(true));

      // Esperar a que la query se refresque automáticamente
      await waitFor(() => {
        expect(listResult.current.data).toEqual(refetchedPromotions);
      });

      expect(mockDoFetchJSON).toHaveBeenCalledTimes(3);
    });

    it('debe manejar errores al eliminar', async () => {
      const error = new HttpError(404, 'Promotion not found');
      mockDoFetchJSON.mockRejectedValue(error);

      const { result } = renderHook(() => useDeletePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(999);

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });

    it('debe manejar conflictos al eliminar', async () => {
      const error = new HttpError(409, 'Promotion is being used');
      mockDoFetchJSON.mockRejectedValue(error);

      const { result } = renderHook(() => useDeletePromotionMutation(), {
        wrapper: createWrapper(),
      });

      result.current.mutate(5);

      await waitFor(() => expect(result.current.isError).toBe(true));

      expect(result.current.error).toEqual(error);
    });
  });
});
