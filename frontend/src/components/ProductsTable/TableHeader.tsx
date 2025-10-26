import { TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';

import { Order } from '@/common/constants';

import { HeadCell, ProductKeys, headCells } from './constants';

interface TableHeaderProps {
  orderBy: ProductKeys;
  orderMode: Order;
  setOrderBy: (value: ProductKeys) => void;
  setOrderMode: (value: Order) => void;
}

export function TableHeader(props: TableHeaderProps) {
  const { setOrderMode, setOrderBy, orderBy, orderMode } = props;

  const createSortHandler = (property: ProductKeys) => () => {
    const isAsc = orderBy === property && orderMode === 'asc';
    setOrderMode(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  return (
    <TableHead>
      <TableRow>
        {headCells.map((headCell: HeadCell) => (
          <TableCell key={headCell.id} align={headCell.numeric ? 'right' : 'left'} padding={'normal'}>
            <TableSortLabel
              active={orderBy === headCell.id}
              direction={orderBy === headCell.id ? orderMode : 'asc'}
              onClick={createSortHandler(headCell.id)}
            >
              {headCell.label}
            </TableSortLabel>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}
