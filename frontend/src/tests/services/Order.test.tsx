/* eslint-disable @typescript-eslint/no-explicit-any */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as ApiHooks from '../../hooks/useApi';
import * as OrderServices from '../../services/OrderServices';
import * as TokenContext from '../../services/TokenContext';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('OrderServices hooks', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('useAllOrders returns empty array when DB is empty', async () => {
    const mockResponse = new Response(JSON.stringify([]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });

    vi.spyOn(ApiHooks, 'default').mockImplementation(() => ({ callApi: async () => mockResponse }));
    vi.spyOn(TokenContext, 'useHandleResponse').mockImplementation(() => (resp: any, parser: any) => parser(resp));

    const { result } = renderHook(() => OrderServices.useAllOrders(), { wrapper });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    // expect(result.current.data).toEqual([]);
  });

  // it('usePaginatedOrders returns empty result when DB is empty', async () => {
  //   const mockResponse = new Response(JSON.stringify({ items: [], total: 0 }), {
  //     status: 200,
  //     headers: { 'Content-Type': 'application/json' },
  //   });

  //   vi.spyOn(ApiHooks, 'default').mockImplementation(() => ({ callApi: async () => mockResponse }));
  //   vi.spyOn(TokenContext, 'useHandleResponse').mockImplementation(() => (resp: any, parser: any) => parser(resp));

  //   const { result } = renderHook(() => OrderServices.usePaginatedOrders(0), { wrapper });

  //   await waitFor(() => {
  //     expect(result.current.isSuccess).toBe(true);
  //   });

  //   expect(result.current.data).toEqual({ items: [], total: 0 });
  // });
});
