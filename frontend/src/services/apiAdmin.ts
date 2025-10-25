import { BASE_API_URL } from '@/config/app-query-client';

import { useAccessTokenGetter } from './TokenContext';

type ApiMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface ApiOptions {
  method: ApiMethod;
  endpoint: string;
  body?: unknown;
  queryParams?: Record<string, string | number | undefined>;
  contentType?: string;
}

export async function api({
  method,
  endpoint,
  body,
  queryParams,
  contentType = 'application/json',
}: ApiOptions): Promise<Response> {
  const getAccessToken = useAccessTokenGetter();
  const token = await getAccessToken();

  const url = new URL(BASE_API_URL + endpoint);
  if (queryParams) {
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value !== undefined) url.searchParams.append(key, String(value));
    });
  }

  return fetch(url.toString(), {
    method,
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': contentType } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}
