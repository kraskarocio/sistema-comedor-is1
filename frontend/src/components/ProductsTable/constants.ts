import { ProductForTable } from '@/models/ProductsAdmin';

export type ProductKeys = keyof ProductForTable | 'actions';
export type Order = 'asc' | 'desc';
export type SortableKeys = Exclude<ProductKeys, 'actions'>;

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
    id: 'stock',
    numeric: true,
    label: 'Stock',
  },
  {
    id: 'actions',
    numeric: true,
    label: 'Actions',
  },
];
