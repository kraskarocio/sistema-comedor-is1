import { Order } from '@/models/Order';

export type OrderKeys = keyof Order;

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
    label: 'User',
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
