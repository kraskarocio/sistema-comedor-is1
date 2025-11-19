import { Order, OrderStatus } from '@/models/Order';

export type OrderKeys = keyof Order;

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  [OrderStatus.PENDING]: 'Pending',
  [OrderStatus.IN_PREPARATION]: 'In Preparation',
  [OrderStatus.READY]: 'Ready',
  [OrderStatus.DELIVERED]: 'Delivered',
  [OrderStatus.CANCELED]: 'Canceled',
};

export type StatusColor = 'default' | 'warning' | 'success' | 'error';

export const ORDER_STATUS_COLORS: Record<OrderStatus, StatusColor> = {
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
    id: 'createdAt',
    numeric: false,
    label: 'Time created',
    isSortable: false,
  },
  {
    id: 'items',
    numeric: false,
    label: 'Order',
    isSortable: false,
  },
  {
    id: 'paymentMethod',
    numeric: false,
    label: 'Payment Method',
    isSortable: false,
  },
  {
    id: 'totalPrice',
    numeric: false,
    label: 'Total price',
    isSortable: false,
  },
  {
    id: 'status',
    numeric: false,
    label: 'Status',
    isSortable: false,
  },
];
