import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import { handleError } from '@/common/utils';
import { BASE_API_URL } from '@/config/app-query-client';
import { AuthResponseSchema, LoginRequest } from '@/models/Login';
import {
  User,
  UserCreate,
  UserCreateResponse,
  UserCreateResponseSchema,
  UserDelete,
  UserPagedResult,
  UserPagedResultSchema,
  UserSchema,
  UserUpdate,
} from '@/models/User';
import { useAccessTokenGetter, useHandleResponse, useToken } from '@/services/TokenContext';

const ITEMS_PER_PAGE = 10;

export function useLogin() {
  const [, setToken] = useToken();

  return useMutation({
    mutationFn: async (req: LoginRequest) => {
      const tokens = await auth('POST', '/sessions', req);
      setToken({ state: 'LOGGED_IN', tokens });
    },
  });
}

export function useRefresh() {
  const [tokenState, setToken] = useToken();

  return useMutation({
    mutationFn: async () => {
      if (tokenState.state !== 'LOGGED_IN') {
        return;
      }

      try {
        const refreshToken = tokenState.tokens.refreshToken;
        const tokenPromise = auth('PUT', '/sessions', { refreshToken });
        setToken({ state: 'REFRESHING', tokenPromise });
        setToken({ state: 'LOGGED_IN', tokens: await tokenPromise });
      } catch (err) {
        setToken({ state: 'LOGGED_OUT' });
        throw err;
      }
    },
  });
}

export function useUserCreate(): UseMutationResult<UserCreateResponse, Error, UserCreate> {
  const handleResponse = useHandleResponse();

  return useMutation<UserCreateResponse, Error, UserCreate>({
    mutationFn: async (data: UserCreate) => {
      const response = await fetch(`${BASE_API_URL}/users`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return handleResponse(response, (json) => UserCreateResponseSchema.parse(json));
    },
  });
}

async function auth(method: 'PUT' | 'POST', endpoint: string, data: object) {
  const response = await fetch(BASE_API_URL + endpoint, {
    method,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw handleError(errorText, 'Invalid email or password');
  }

  const json = await response.json();
  return AuthResponseSchema.parse(json);
}

export function usePaginatedEmployees(
  page: number = 0,
  size: number = ITEMS_PER_PAGE,
  // sortBy: string = 'name',
  sortDir: 'asc' | 'desc' = 'asc',
  name?: string,
): UseQueryResult<UserPagedResult> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<UserPagedResult>({
    queryKey: ['users', page, size, /* sortBy, */ sortDir, name ?? null],
    queryFn: async (): Promise<UserPagedResult> => {
      const queryParams = new URLSearchParams({
        page: String(page),
        size: String(size),
        // sortBy,
        sortDir,
      });
      if (name) queryParams.append('name', name);

      const response = await fetch(`${BASE_API_URL}/users/employees/pageable?${queryParams.toString()}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${await getAccessToken()}`,
        },
      });

      return handleResponse(response, (json: unknown) => UserPagedResultSchema.parse(json));
    },
  });
}

/**
 * Hook to update an existing user.
 *
 * @returns React Query mutation to update a user.
 */
export function useUserUpdate(): UseMutationResult<User, Error, UserUpdate> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<User, Error, UserUpdate>({
    mutationFn: async (data: UserUpdate) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/users/${data.id}`, {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return handleResponse(response, (json) => UserSchema.parse(json));
    },
  });
}

/**
 * Hook to delete a user.
 *
 * @returns React Query mutation to delete a user.
 */
export function useUserDelete(): UseMutationResult<void, Error, UserDelete> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<void, Error, UserDelete>({
    mutationFn: async (data: UserDelete) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/users/${data.id}`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      return handleResponse(response, () => undefined);
    },
  });
}

/**
 * Hook to create a new employee.
 *
 * @returns React Query mutation to create an employee.
 */
export function useEmployeeCreate(): UseMutationResult<User, Error, UserCreate> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<User, Error, UserCreate>({
    mutationFn: async (data: UserCreate) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/users`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return handleResponse(response, (json) => UserSchema.parse(json));
    },
  });
}

export function useCurrentUser(): UseQueryResult<User> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<User>({
    queryKey: ['users', 'me'],
    queryFn: async (): Promise<User> => {
      const token = await getAccessToken();

      const response = await fetch(`${BASE_API_URL}/users/me`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      return handleResponse(response, (json: unknown) => UserSchema.parse(json));
    },
  });
}
