import { BASE_API_URL } from '@/config/app-query-client';

import { useAccessTokenGetter } from '../services/TokenContext';

type ApiMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface ApiOptions {
  method: ApiMethod;
  endpoint: string;
  needAuth?: boolean;
  body?: unknown;
  queryParams?: Record<string, string | number | undefined>;
}

const useApi = () => {
  const getAccessToken = useAccessTokenGetter();

  const callApi = async ({
    method,
    endpoint,
    body,
    queryParams,
    needAuth = false,
  }: ApiOptions): Promise<Response> => {
    const token = needAuth ? await getAccessToken() : undefined;

    const url = new URL(BASE_API_URL + endpoint);
    if (queryParams) {
      Object.entries(queryParams).forEach(([key, value]) => {
        if (value !== undefined) url.searchParams.append(key, String(value));
      });
    }

    const response = await fetch(url.toString(), {
      method,
      headers: {
        Accept: 'application/json',
        ...(needAuth && token ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });

    return response;
  };

  return { callApi };
};

export default useApi;
