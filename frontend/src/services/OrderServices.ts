import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import { Order, OrderCreateRequestDTO, OrderPagedResult } from '@/models/Order';

import useApi from '../hooks/useApi';
import { useHandleResponse } from './TokenContext';

const ORDER_ENDPOINT = '/orders';
const NUMBER_ORDERS_PER_PAGE = 10;

export function useOrderCreate(): UseMutationResult<Order, Error, OrderCreateRequestDTO> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<Order, Error, OrderCreateRequestDTO>({
    mutationFn: async (items) => {
      const response = await callApi({
        method: 'POST',
        endpoint: ORDER_ENDPOINT,
        body: items,
        needAuth: true,
      });

      return handleResponse(response, (json) => json as Order);
    },
  });
}

export function useAllOrders(): UseQueryResult<Order[]> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<Order[]>({
    queryKey: ['orders-all'],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: ORDER_ENDPOINT,
        needAuth: true,
      });

      return handleResponse(response, (json) => json as Order[]);
    },
  });
}

export function usePaginatedOrders(page = 0, size = NUMBER_ORDERS_PER_PAGE): UseQueryResult<OrderPagedResult> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<OrderPagedResult>({
    queryKey: ['orders', page, size],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: `${ORDER_ENDPOINT}/pageable`,
        queryParams: { page, size },
        needAuth: true,
      });

      return handleResponse(response, (json) => json as OrderPagedResult);
    },
  });
}

export function useMyOrders(): UseQueryResult<Order[]> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<Order[]>({
    queryKey: ['orders-my'],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: `${ORDER_ENDPOINT}/my_orders`,
        needAuth: true,
      });

      return handleResponse(response, (json) => json as Order[]);
    },
  });
}

export function useMyOrdersPaginated(
  page = 0,
  size = NUMBER_ORDERS_PER_PAGE,
  sortDir = 'asc',
): UseQueryResult<OrderPagedResult> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<OrderPagedResult>({
    queryKey: ['orders-my-pageable', page, size, sortDir],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: `${ORDER_ENDPOINT}/my_orders/pageable`,
        queryParams: { page, size, sortDir },
        needAuth: true,
      });

      return handleResponse(response, (json) => json as OrderPagedResult);
    },
  });
}

export function useOrderById(id?: number): UseQueryResult<Order> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<Order>({
    queryKey: ['orders', id],
    queryFn: async () => {
      if (!id) throw new Error('Order ID is required');
      const response = await callApi({
        method: 'GET',
        endpoint: `${ORDER_ENDPOINT}/${id}`,
        needAuth: true,
      });

      return handleResponse(response, (json) => json as Order);
    },
    enabled: Boolean(id),
  });
}

export function useMyOrderById(id?: number): UseQueryResult<Order> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<Order>({
    queryKey: ['orders-my', id],
    queryFn: async () => {
      if (!id) throw new Error('Order ID is required');
      const response = await callApi({
        method: 'GET',
        endpoint: `${ORDER_ENDPOINT}/my_orders/${id}`,
        needAuth: true,
      });

      return handleResponse(response, (json) => json as Order);
    },
    enabled: Boolean(id),
  });
}

export function useCancelMyOrder(): UseMutationResult<void, Error, number> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<void, Error, number>({
    mutationFn: async (id) => {
      const response = await callApi({
        method: 'PATCH',
        endpoint: `${ORDER_ENDPOINT}/my_orders/${id}/cancel`,
        needAuth: true,
      });

      return handleResponse(response, () => undefined);
    },
  });
}

export function useAdvanceOrderState(): UseMutationResult<void, Error, number> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<void, Error, number>({
    mutationFn: async (id) => {
      const response = await callApi({
        method: 'PATCH',
        endpoint: `${ORDER_ENDPOINT}/${id}/advance`,
        needAuth: true,
      });

      return handleResponse(response, () => undefined);
    },
  });
}
