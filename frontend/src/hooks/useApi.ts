import { BASE_API_URL } from '@/config/app-query-client';

import { useAccessTokenGetter } from '../services/TokenContext';

type ApiMethod = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface ApiOptions {
  method: ApiMethod;
  endpoint: string;
  needAuth?: boolean;
  body?: unknown;
  queryParams?: Record<string, string | number | undefined>;
  contentType?: string;
}

const useApi = () => {
  const getAccessToken = useAccessTokenGetter();

  const callApi = async ({
    method,
    endpoint,
    body,
    queryParams,
    needAuth = false,
    contentType = 'application/json',
  }: ApiOptions): Promise<Response> => {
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
        ...(needAuth ? { Authorization: `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Type': contentType } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  };

  return { callApi };
};

export default useApi;
