import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import { MockedFunction, afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as TokenContext from '@/services/TokenContext';
import { useLogin } from '@/services/UserServices';

vi.mock('@/services/TokenContext', () => ({
  useToken: vi.fn(() => [{ state: 'LOGGED_OUT' }, vi.fn()]),
}));

vi.mock('@/config/app-query-client', () => ({
  BASE_API_URL: 'http://localhost:3000',
}));

describe('UserServices - useLogin / auth error handling', () => {
  let globalFetch: typeof global.fetch;

  beforeEach(() => {
    globalFetch = global.fetch;
  });

  afterEach(() => {
    global.fetch = globalFetch;
    vi.restoreAllMocks();
  });

  function renderUseLogin() {
    const queryClient = new QueryClient();
    return renderHook(() => useLogin(), {
      wrapper: ({ children }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>,
    });
  }

  it("throws 'Invalid email or password' on 401", async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify({ message: 'Invalid email or password' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    const { result } = renderUseLogin();

    await expect(result.current.mutateAsync({ email: 'test@test.com', password: '1234' })).rejects.toThrow(
      'Invalid email or password',
    );
  });

  it('calls setToken correctly on success', async () => {
    const fakeTokens = { accessToken: 'abc', refreshToken: 'def' };

    global.fetch = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify(fakeTokens), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    const setTokenMock = vi.fn();

    (TokenContext.useToken as MockedFunction<typeof TokenContext.useToken>).mockReturnValue([
      { state: 'LOGGED_OUT' },
      setTokenMock,
    ]);

    const { result } = renderUseLogin();

    await result.current.mutateAsync({
      email: 'test@test.com',
      password: '1234',
    });

    expect(setTokenMock).toHaveBeenCalledWith({
      state: 'LOGGED_IN',
      tokens: fakeTokens,
    });
  });
});
