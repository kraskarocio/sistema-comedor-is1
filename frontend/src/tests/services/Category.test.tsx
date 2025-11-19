import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react-hooks';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import * as CategoryServices from '@/services/CategoryServices';
import * as ApiHooks from '@/services/hooks/useApi';
import * as TokenContext from '@/services/TokenContext';
import { CategorySchema, CategoryPagedResultSchema } from '@/models/Category';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: false },
  },
});

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
);

describe('CategoryServices hooks - frontend tests (empty DB)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();

    vi.spyOn(ApiHooks, 'default').mockReturnValue({
      callApi: async () => [],
    });

    vi.spyOn(TokenContext, 'useHandleResponse').mockImplementation((resp, parseFn) =>
      parseFn(resp)
    );
  });

  it('useAllCategories fetches empty array successfully', async () => {
    const { result, waitForNextUpdate } = renderHook(() => CategoryServices.useAllCategories(), { wrapper });

    await waitForNextUpdate();

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data).toEqual(CategorySchema.array().parse([]));
  });

  it('usePaginatedCategories fetches empty paginated result', async () => {
    const { result, waitForNextUpdate } = renderHook(() => CategoryServices.usePaginatedCategories(0), { wrapper });

    await waitForNextUpdate();

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data).toEqual(CategoryPagedResultSchema.parse({ content: [], totalElements: 0, totalPages: 0 }));
  });

  it('useCategoryById returns empty for non-existing id', async () => {
    const { result, waitForNextUpdate } = renderHook(() => CategoryServices.useCategoryById(1), { wrapper });

    await waitForNextUpdate();

    expect(result.current.isSuccess).toBe(true);
    expect(result.current.data).toEqual(CategorySchema.parse({})); // Depende de tu schema
  });
});
