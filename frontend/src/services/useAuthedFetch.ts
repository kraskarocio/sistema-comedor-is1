import { useAccessTokenGetter, useHandleResponse } from '@/services/TokenContext';

export class HttpError extends Error {
  status: number;
  body?: string;
  constructor(status: number, body?: string) {
    super(`HTTP ${status}`);
    this.status = status;
    this.body = body;
  }
}

export function useAuthedFetch() {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse(); // already treats 401/403 as "Attempting token refresh"

  async function doFetchJSON<T>(input: RequestInfo, init?: RequestInit): Promise<T> {
    const attach = (t: string): RequestInit => ({
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
        Authorization: `Bearer ${t}`,
      },
    });

    const token1 = await getAccessToken();
    let res = await fetch(input, attach(token1));

    try {
      return await handleResponse(res, (json) => json as T);
    } catch (err: any) {
      if (err?.message !== 'Attempting token refresh') {
        // non-auth errors -> throw HttpError for react-query
        const body = await res.text().catch(() => '');
        throw new HttpError(res.status, body);
      }
      // retry once with fresh token
      const token2 = await getAccessToken();
      res = await fetch(input, attach(token2));

      if (res.ok) return (await res.json()) as T;
      const body = await res.text().catch(() => '');
      throw new HttpError(res.status, body);
    }
  }

  return { doFetchJSON };
}
