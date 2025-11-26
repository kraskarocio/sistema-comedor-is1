import { MarketeableKind, PaymentMethod } from '@/common/constants';

export enum OrderStatus {
  CREATED = "CREATED",
  PAID = "PAID",
  PENDING = 'PENDING',
  IN_PREPARATION = 'IN_PREPARATION',
  READY = 'READY',
  DELIVERED = 'DELIVERED',
  CANCELED = 'CANCELED',
}

export interface OrderItemRequestDTO {
  item_id: number;
  type: MarketeableKind;
  quantity: number;
}

export interface OrderCreateRequestDTO {
  paymentMethod: PaymentMethod;
  urlReceipt: string;
  items: OrderItemRequestDTO[];
  totalPrice: number;
}

export interface OrderPagedResult {
  content: Order[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface Order {
  id: number;
  userId: string;
  urlReceipt?: string;
  status: OrderStatus;
  createdAt: string;
  items: Items[];
  paymentMethod: PaymentMethod;
  totalPrice: number;
}

export interface Items {
  id: number;
  referenceId: string;
  type: string;
  quantity: number;
  name: string;
}
