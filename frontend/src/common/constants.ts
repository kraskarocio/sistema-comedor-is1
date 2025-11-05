export enum SignCurrency {
  Pesos = '$',
  Dollars = 'US$',
  Euros = '€',
}

export interface GenderOption {
  label: string;
  value: string;
}

export const genderOptions: GenderOption[] = [
  { label: 'Male', value: 'masculino' },
  { label: 'Female', value: 'femenino' },
  { label: 'Other', value: 'otro' },
  { label: 'I prefer not to say', value: 'prefiero_no_decir' },
];

export type EntityType = 'product' | 'ingredient' | 'combo' | 'employee';

export type Order = 'asc' | 'desc';

export type SortableKeys = 'name' | 'price';

export const SIZE_CELL = 53;

export const SNACKBAR_DURATION_MS = 5000;

export interface FormRef {
  reset: () => void;
}

export const FIRST_PAGE = 0;
