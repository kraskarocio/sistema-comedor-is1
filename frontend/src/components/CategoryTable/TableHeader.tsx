import { TableCell, TableHead, TableRow, TableSortLabel } from '@mui/material';

import { Order, SortableKeys } from '@/common/constants';
import { theme } from '@/config/theme';

import { HeadCell, Keys, headCells } from './constants';

interface TableHeaderProps {
  orderBy: Keys;
  orderMode: Order;
  setOrderBy: (value: SortableKeys) => void;
  setOrderMode: (value: Order) => void;
}

export function TableHeader(props: TableHeaderProps) {
  const { setOrderMode, setOrderBy, orderBy, orderMode } = props;

  const createSortHandler = (property: SortableKeys) => () => {
    const isAsc = orderBy === property && orderMode === 'asc';
    setOrderMode(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  return (
    <TableHead>
      <TableRow sx={{ backgroundColor: theme.palette.turquoise.turquoiseBlur }}>
        {headCells.map((headCell: HeadCell) => {
          return (
            <TableCell
              key={headCell.id}
              align={headCell.numeric ? 'right' : 'left'}
              padding="normal"
              sortDirection={orderBy === headCell.id ? orderMode : false}
              sx={{ fontWeight: 'bold' }}
            >
              {headCell.isSortable ? (
                <TableSortLabel
                  active={orderBy === headCell.id}
                  direction={orderBy === headCell.id ? orderMode : 'asc'}
                  onClick={createSortHandler(headCell.id as SortableKeys)}
                >
                  {headCell.label}
                </TableSortLabel>
              ) : (
                headCell.label
              )}
            </TableCell>
          );
        })}
      </TableRow>
    </TableHead>
  );
}
