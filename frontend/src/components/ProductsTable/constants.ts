import { Combo } from '@/models/Combo';
import { Product } from '@/models/Product';

export type Keys = keyof Product | keyof Combo | 'actions';

export type SortableKeys = 'name' | 'price';

export interface HeadCell {
  id: Keys;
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
