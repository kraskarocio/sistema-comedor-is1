import { Ingredient } from '@/models/Ingredients.ts';

export type IngredientKeys = keyof Ingredient | 'actions';

export type SortableKeys = 'name' | 'stock';

export interface HeadCell {
  id: IngredientKeys;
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
    id: 'stock',
    numeric: true,
    label: 'Stock',
    isSortable: false,
  },
  {
    id: 'actions',
    numeric: true,
    label: 'Actions',
    isSortable: false,
  },
];
