import { Employee } from '@/models/Employee';

export type EmployeeKeys = keyof Employee | 'actions';

export interface HeadCell {
  id: EmployeeKeys;
  label: string;
  numeric: boolean;
}

export type SortableKeys = 'name' | 'surname';

export const headCells: readonly HeadCell[] = [
  {
    id: 'name',
    numeric: false,
    label: 'Name',
  },
  {
    id: 'surname',
    numeric: false,
    label: 'Surname',
  },
  {
    id: 'email',
    numeric: true,
    label: 'Email',
  },
  {
    id: 'actions',
    numeric: true,
    label: 'Actions',
  },
];
