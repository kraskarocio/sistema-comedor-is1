import { Combo } from '@/models/Combo';

export type Keys = keyof Combo | 'actions';

export type SortableKeys = 'name' | 'price';

export interface HeadCell {
  id: Keys;
  label: string;
  numeric: boolean;
  isSortable: boolean;
}

export const headCells: readonly HeadCell[] = [
  {
    id: 'name',
    numeric: false,
    label: 'Name',
    isSortable: true,
  },
  {
    id: 'description',
    numeric: false,
    label: 'Description',
    isSortable: false,
  },
  {
    id: 'price',
    numeric: true,
    label: 'Price ($)',
    isSortable: false,
  },
  {
    id: 'maxStockPossible',
    numeric: true,
    label: 'Stock',
    isSortable: false,
  },
  {
    id: 'products',
    numeric: true,
    label: 'Products',
    isSortable: false,
  },
  {
    id: 'categories',
    numeric: true,
    label: 'Categories',
    isSortable: false,
  },
  {
    id: 'actions',
    numeric: true,
    label: 'Actions',
    isSortable: false,
  },
];
