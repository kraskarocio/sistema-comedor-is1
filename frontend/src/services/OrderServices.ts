import { UseMutationResult, UseQueryResult, useMutation, useQuery } from '@tanstack/react-query';

import useApi from '../hooks/useApi';
import { useHandleResponse } from './TokenContext';

export interface OrderItemRequestDTO {
  productId: number;
  quantity: number;
}

export interface OrderResponseDTO {
  id: number;
  userId: number;
  status: string;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: {
    id: number;
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
  }[];
}

export interface OrderPagedResult {
  content: OrderResponseDTO[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

const ORDER_ENDPOINT = '/orders';
const NUMBER_ORDERS_PER_PAGE = 10;


export function useOrderCreate(): UseMutationResult<OrderResponseDTO, Error, OrderItemRequestDTO[]> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useMutation<OrderResponseDTO, Error, OrderItemRequestDTO[]>({
    mutationFn: async (items) => {
      const response = await callApi({
        method: 'POST',
        endpoint: ORDER_ENDPOINT,
        body: items,
      });

      return handleResponse(response, (json) => json as OrderResponseDTO);
    },
  });
}

export function useAllOrders(): UseQueryResult<OrderResponseDTO[]> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<OrderResponseDTO[]>({
    queryKey: ['orders-all'],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: ORDER_ENDPOINT,
      });

      return handleResponse(response, (json) => json as OrderResponseDTO[]);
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
      });

      return handleResponse(response, (json) => json as OrderPagedResult);
    },
  });
}

export function useMyOrders(): UseQueryResult<OrderResponseDTO[]> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<OrderResponseDTO[]>({
    queryKey: ['orders-my'],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: `${ORDER_ENDPOINT}/my_orders`,
      });

      return handleResponse(response, (json) => json as OrderResponseDTO[]);
    },
  });
}

export function useMyOrdersPaginated(page = 0, size = NUMBER_ORDERS_PER_PAGE): UseQueryResult<OrderPagedResult> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<OrderPagedResult>({
    queryKey: ['orders-my-pageable', page, size],
    queryFn: async () => {
      const response = await callApi({
        method: 'GET',
        endpoint: `${ORDER_ENDPOINT}/my_orders/pageable`,
        queryParams: { page, size },
      });

      return handleResponse(response, (json) => json as OrderPagedResult);
    },
  });
}

export function useOrderById(id?: number): UseQueryResult<OrderResponseDTO> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<OrderResponseDTO>({
    queryKey: ['orders', id],
    queryFn: async () => {
      if (!id) throw new Error('Order ID is required');
      const response = await callApi({
        method: 'GET',
        endpoint: `${ORDER_ENDPOINT}/${id}`,
      });

      return handleResponse(response, (json) => json as OrderResponseDTO);
    },
    enabled: Boolean(id),
  });
}

export function useMyOrderById(id?: number): UseQueryResult<OrderResponseDTO> {
  const handleResponse = useHandleResponse();
  const { callApi } = useApi();

  return useQuery<OrderResponseDTO>({
    queryKey: ['orders-my', id],
    queryFn: async () => {
      if (!id) throw new Error('Order ID is required');
      const response = await callApi({
        method: 'GET',
        endpoint: `${ORDER_ENDPOINT}/my_orders/${id}`,
      });

      return handleResponse(response, (json) => json as OrderResponseDTO);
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
      });

      return handleResponse(response, () => undefined);
    },
  });
}
