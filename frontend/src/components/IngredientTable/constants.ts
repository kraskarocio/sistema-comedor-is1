import { Ingredient } from '@/models/Ingredients.ts';

export type IngredientKeys = keyof Ingredient | 'actions';

export type SortableKeys = Exclude<IngredientKeys, 'actions'>;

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
