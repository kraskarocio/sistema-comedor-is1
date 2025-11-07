import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import { BASE_API_URL } from '@/config/app-query-client';
import {
  Employee,
  EmployeeCreate,
  EmployeeDelete,
  EmployeePagedResult,
  EmployeePagedResultSchema,
  EmployeeSchema,
  EmployeeUpdate,
} from '@/models/Employee';

import { useAccessTokenGetter, useHandleResponse } from './TokenContext';

const NUMB_EMPLOYEE_PER_PAGE = 10;

export function useAllEmployees(): UseQueryResult<Employee[]> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<Employee[]>({
    queryKey: ['employee-all'],
    queryFn: async (): Promise<Employee[]> => {
      const token = await getAccessToken();

      const response = await fetch(`${BASE_API_URL}/users/employees`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      console.log('response', response);
      return handleResponse(response, (json) => EmployeeSchema.array().parse(json));
    },
  });
}

export function usePaginatedEmployees(
  page: number = 0,
  size: number = NUMB_EMPLOYEE_PER_PAGE,
  sortBy: string = 'name',
  sortDir: 'asc' | 'desc' = 'asc',
  name?: string,
): UseQueryResult<EmployeePagedResult> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<EmployeePagedResult>({
    queryKey: ['employees', page, size, sortBy, sortDir, name ?? null],
    queryFn: async (): Promise<EmployeePagedResult> => {
      const queryParams = new URLSearchParams({
        page: String(page),
        size: String(size),
        sortBy,
        sortDir,
      });
      if (name) queryParams.append('name', name);

      const response = await fetch(`${BASE_API_URL}/users/employees/paginable?${queryParams.toString()}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${await getAccessToken()}`,
        },
      });

      return handleResponse(response, (json: unknown) => EmployeePagedResultSchema.parse(json));
    },
  });
}

export function useEmployeeSearchByName(name: string): UseQueryResult<Employee[]> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useQuery<Employee[]>({
    queryKey: ['employees-search', name],
    queryFn: async (): Promise<Employee[]> => {
      const token = await getAccessToken();
      const queryParams = new URLSearchParams();
      if (name) queryParams.append('name', name);

      const response = await fetch(`${BASE_API_URL}/users/employees?${queryParams.toString()}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      return handleResponse(response, (json) => EmployeeSchema.array().parse(json));
    },
    enabled: Boolean(name),
  });
}

/**
 * Hook to create a new employee.
 *
 * @returns React Query mutation to create an employee.
 */
export function useEmployeeCreate(): UseMutationResult<Employee, Error, EmployeeCreate> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<Employee, Error, EmployeeCreate>({
    mutationFn: async (data: EmployeeCreate) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/users/employees`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return handleResponse(response, (json) => EmployeeSchema.parse(json));
    },
  });
}

/**
 * Hook to update an existing employee.
 *
 * @returns React Query mutation to update an employee.
 */
export function useEmployeeUpdate(): UseMutationResult<Employee, Error, EmployeeUpdate> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<Employee, Error, EmployeeUpdate>({
    mutationFn: async (data: EmployeeUpdate) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/users/employees/${data.id}`, {
        method: 'PATCH',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      return handleResponse(response, (json) => EmployeeSchema.parse(json));
    },
  });
}

/**
 * Hook to delete an employee.
 *
 * @returns React Query mutation to delete an employee.
 */
export function useEmployeeDelete(): UseMutationResult<void, Error, EmployeeDelete> {
  const getAccessToken = useAccessTokenGetter();
  const handleResponse = useHandleResponse();

  return useMutation<void, Error, EmployeeDelete>({
    mutationFn: async (data: EmployeeDelete) => {
      const token = await getAccessToken();
      const response = await fetch(`${BASE_API_URL}/users/employees/${data.id}`, {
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
