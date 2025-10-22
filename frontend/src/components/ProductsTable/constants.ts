import {  ProductAdmin } from '@/models/Product';

export type ProductKeys = keyof ProductAdmin | 'actions';
export type Order = 'asc' | 'desc';
export type SortableKeys = 'name' | 'price';

export interface EnhancedTableProps {
  numSelected: number;
  onRequestSort: (event: React.MouseEvent<unknown>, property: ProductKeys) => void;
  onSelectAllClick: (event: React.ChangeEvent<HTMLInputElement>) => void;
  order: Order;
  orderBy: string;
  rowCount: number;
}

export interface HeadCell {
  id: ProductKeys;
  label: string;
  numeric: boolean;
}

export const headCells: readonly HeadCell[] = [
  {
    id: 'name',
    numeric: false,
    label: 'Name',
  },
  {
    id: 'description',
    numeric: false,
    label: 'Description',
  },
  {
    id: 'price',
    numeric: true,
    label: 'Price ($)',
  },
  {
    id: 'maxStockPossible',
    numeric: true,
    label: 'Stock',
  },
  {
    id: 'actions',
    numeric: true,
    label: 'Actions',
  },
];
