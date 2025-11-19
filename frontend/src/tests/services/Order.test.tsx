import { renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as OrderServices from '../OrderServices';
import * as ApiHooks from '../hooks/useApi';
import * as TokenContext from '../TokenContext';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function wrapper({ children }: { children: React.ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}

describe('OrderServices hooks', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('useAllOrders returns empty array when DB is empty', async () => {
    vi.spyOn(ApiHooks, 'default').mockImplementation(() => ({ callApi: async () => [] }));
    vi.spyOn(TokenContext, 'useHandleResponse').mockImplementation(() => (resp: any, parser: any) => parser(resp));

    const { result, waitForNextUpdate } = renderHook(() => OrderServices.useAllOrders(), { wrapper });

    await waitForNextUpdate();

    expect(result.current.data).toEqual([]);
    expect(result.current.isSuccess).toBe(true);
  });

  it('usePaginatedOrders returns empty result when DB is empty', async () => {
    vi.spyOn(ApiHooks, 'default').mockImplementation(() => ({ callApi: async () => ({ items: [], total: 0 }) }));
    vi.spyOn(TokenContext, 'useHandleResponse').mockImplementation(() => (resp: any, parser: any) => parser(resp));

    const { result, waitForNextUpdate } = renderHook(() => OrderServices.usePaginatedOrders(0), { wrapper });

    await waitForNextUpdate();

    expect(result.current.data).toEqual({ items: [], total: 0 });
    expect(result.current.isSuccess).toBe(true);
  });
});
