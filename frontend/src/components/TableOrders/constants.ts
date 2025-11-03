import { Order } from '@/models/Order';

export type OrderKeys = keyof Order;

export enum OrderStatus {
  PENDING = 'PENDING',
  IN_PREPARATION = 'IN_PREPARATION',
  READY = 'READY',
  DELIVERED = 'DELIVERED',
  CANCELED = 'CANCELED',
}

export const ORDER_STATUS_LABELS: Record<any, any> = {
  [OrderStatus.PENDING]: 'Pendiente',
  [OrderStatus.IN_PREPARATION]: 'En preparación',
  [OrderStatus.READY]: 'Lista',
  [OrderStatus.DELIVERED]: 'Entregada',
  [OrderStatus.CANCELED]: 'Cancelada',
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
    id: 'user',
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
