import { Order, OrderStatus } from '@/models/Order';

export type OrderKeys = keyof Order;

export const ORDER_STATUS_LABELS: Record<any, any> = {
  [OrderStatus.PENDING]: 'Pending',
  [OrderStatus.IN_PREPARATION]: 'In Preparation',
  [OrderStatus.READY]: 'Ready',
  [OrderStatus.DELIVERED]: 'Delivered',
  [OrderStatus.CANCELED]: 'Canceled',
};

export const ORDER_STATUS_COLORS: Record<any, 'default' | 'warning' | 'success' | 'error'> = {
  [OrderStatus.PENDING]: 'default',
  [OrderStatus.IN_PREPARATION]: 'warning',
  [OrderStatus.READY]: 'success',
  [OrderStatus.DELIVERED]: 'success',
  [OrderStatus.CANCELED]: 'error',
};

export interface HeadCell {
  id: OrderKeys;
  label: string;
  numeric: boolean;
  isSortable: boolean;
}

export const headCells: readonly HeadCell[] = [
  {
    id: 'id',
    numeric: false,
    label: 'Order ID',
    isSortable: false,
  },
  {
    id: 'userId',
    numeric: false,
    label: 'User ID',
    isSortable: false,
  },
  {
    id: 'items',
    numeric: false,
    label: 'Order',
    isSortable: false,
  },
  {
    id: 'createdAt',
    numeric: false,
    label: 'Time created',
    isSortable: false,
  },
  {
    id: 'status',
    numeric: false,
    label: 'Status',
    isSortable: false,
  },
];

