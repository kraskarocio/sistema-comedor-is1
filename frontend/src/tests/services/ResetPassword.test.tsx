import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';

import { usePasswordResetSubmit } from '@/services/resetPasswordService.ts';

vi.mock('@/config/app-query-client', () => ({
  BASE_API_URL: 'http://localhost:3000',
}));

describe('ResetPassword - usePasswordResetSubmit', () => {
  let globalFetch: typeof global.fetch;

  beforeEach(() => {
    globalFetch = global.fetch;
  });

  afterEach(() => {
    global.fetch = globalFetch;
    vi.restoreAllMocks();
  });

  function renderUsePasswordResetSubmit() {
    const queryClient = new QueryClient();
    return renderHook(() => usePasswordResetSubmit(), {
      wrapper: ({ children }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>,
    });
  }

  it('throws "Invalid or expired token." on 401', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: false,
        status: 401,
        text: () => Promise.resolve(''),
      }),
    );

    const { result } = renderUsePasswordResetSubmit();

    await expect(
      result.current.mutateAsync({ token: 'fake-token', newPassword: '1234' }),
    ).rejects.toThrow('Invalid or expired token.');
  });

  it('returns true on successful password reset', async () => {
    global.fetch = vi.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve({}),
      }),
    );

    const { result } = renderUsePasswordResetSubmit();

    const response = await result.current.mutateAsync({ token: 'valid-token', newPassword: '1234' });
    expect(response).toBe(true);
  });
});
