export enum SignCurrency {
  Pesos = '$',
  Dollars = 'US$',
  Euros = '€',
}

export interface GenderOption {
  label: string;
  value: string;
}
export enum UserRole {
  ADMIN = 'ROLE_ADMIN',
  USER = 'ROLE_USER',
  EMPLOYEE = 'ROLE_EMPLOYEE',
}

export type MarketeableKind = 'PRODUCT' | 'COMBO';

export const USER_ROLES = {
  ADMIN: 'ROLE_ADMIN' as UserRole,
  EMPLOYEE: 'ROLE_EMPLOYEE' as UserRole,
  USER: 'ROLE_USER' as UserRole,
};

export const genderOptions: GenderOption[] = [
  { label: 'Male', value: 'masculino' },
  { label: 'Female', value: 'femenino' },
  { label: 'Other', value: 'otro' },
  { label: 'I prefer not to say', value: 'prefiero_no_decir' },
];

export type EntityType = 'product' | 'ingredient' | 'combo' | 'employee' | 'category';

export type Order = 'asc' | 'desc';

export type SortableKeys = 'name' | 'price';

export const SIZE_CELL = 53;

export const SNACKBAR_DURATION_MS = 6000;

export interface FormRef {
  reset: () => void;
}

export const FIRST_PAGE = 0;

export type PaymentMethod = 'TRANSFER' | 'CASH';
