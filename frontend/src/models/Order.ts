export enum OrderStatus {
  PENDING = 'PENDING',
  IN_PREPARATION = 'IN_PREPARATION',
  READY = 'READY',
  DELIVERED = 'DELIVERED',
  CANCELED = 'CANCELED',
}

export enum ItemType {
  PRODUCT = 'PRODUCT',
  COMBO = 'COMBO',
}
export interface OrderItemRequestDTO {
  item_id: number;
  type: ItemType;
  quantity: number;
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
  status: OrderStatus;
  createdAt: string;
  items: Items[];
}

export interface Items {
  id: number;
  referenceId: string;
  type: string;
  quantity: number;
  name: string;
}
