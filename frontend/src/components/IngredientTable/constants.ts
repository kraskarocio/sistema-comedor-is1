import { Ingredient } from '@/models/Ingredients.ts';

export type IngredientKeys = keyof Ingredient | 'actions';
export type Order = 'asc' | 'desc';
export type SortableKeys = Exclude<IngredientKeys, 'actions'>;

export interface EnhancedTableProps {
  numSelected: number;
  onRequestSort: (event: React.MouseEvent<unknown>, property: IngredientKeys) => void;
  onSelectAllClick: (event: React.ChangeEvent<HTMLInputElement>) => void;
  order: Order;
  orderBy: string;
  rowCount: number;
}

export interface HeadCell {
  id: IngredientKeys;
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