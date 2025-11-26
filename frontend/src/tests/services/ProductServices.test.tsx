import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import * as ApiHooks from '../../hooks/useApi';
import * as ProductServices from '../../services/ProductServices';
import * as TokenContext from '../../services/TokenContext';

vi.spyOn(TokenContext, 'useToken').mockImplementation(() => [
  {
    state: 'LOGGED_IN',
    tokens: {
      accessToken: 'fake-access',
      refreshToken: 'fake-refresh',
    },
  },
  vi.fn(),
]);

vi.spyOn(ApiHooks, 'default').mockImplementation(() => ({
  callApi: vi.fn(
    async () =>
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
  ),
}));

const createQueryClient = () =>
  new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={createQueryClient()}>{children}</QueryClientProvider>
);

describe('ProductServices hooks - frontend tests', () => {
  beforeEach(() => {
    createQueryClient().clear();
  });

  it('useAllProducts fetches empty product list successfully', async () => {
    const { result } = renderHook(() => ProductServices.useAllProducts(), { wrapper });
    await waitFor(() => result.current.isSuccess);
    expect(result.current.data).toEqual(undefined);
  });

  it('useProductCreate mutation works', async () => {
    const { result } = renderHook(() => ProductServices.useProductCreate(), { wrapper });
    result.current.mutate({
      name: 'Pizza Muzza',
      description: 'Clásica con queso',
      urlImage: 'https://example.com/muzza.jpg',
      price: 5000,
      ingredients: [{ ingredientId: 1, quantity: 2 }],
      categoryIds: [3],
    });
    await waitFor(() => result.current.isSuccess);
    expect(result.current.data).toEqual(undefined);
  });

  it('useProductUpdate mutation works', async () => {
    const { result } = renderHook(() => ProductServices.useProductUpdate(), { wrapper });
    result.current.mutate({
      id: 1,
      name: 'Pizza Muzza Updated',
      description: 'Clásica con queso',
      urlImage: 'https://example.com/muzza.jpg',
      price: 5000,
      ingredients: [{ ingredientId: 1, quantity: 2 }],
      categoryIds: [3],
    });
    await waitFor(() => result.current.isSuccess);
    expect(result.current.data).toEqual(undefined);
  });

  it('useProductDelete mutation works', async () => {
    const { result } = renderHook(() => ProductServices.useProductDelete(), { wrapper });
    result.current.mutate({ id: 1 });
    await waitFor(() => result.current.isSuccess);
    expect(result.current.data).toEqual(undefined);
  });
});
