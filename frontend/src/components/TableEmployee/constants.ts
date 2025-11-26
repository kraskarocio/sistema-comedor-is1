import { UserCreateResponse } from '@/models/User';

export type EmployeeKeys = keyof UserCreateResponse | 'actions';

export interface HeadCell {
  id: EmployeeKeys;
  label: string;
  numeric: boolean;
  isSortable: boolean;
}

export type SortableKeys = 'name';

export const headCells: readonly HeadCell[] = [
  {
    id: 'name',
    numeric: false,
    label: 'Name',
    isSortable: true,
  },
  {
    id: 'surname',
    numeric: false,
    label: 'Surname',
    isSortable: false,
  },
  {
    id: 'email',
    numeric: true,
    label: 'Email',
    isSortable: false,
  },
  {
    id: 'actions',
    numeric: true,
    label: 'Actions',
    isSortable: false,
  },
];
