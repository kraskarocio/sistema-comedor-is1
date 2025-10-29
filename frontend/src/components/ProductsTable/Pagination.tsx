import { TablePagination } from '@mui/material';

interface Props {
  count: number;
  rowsPerPage: number;
  page: number;
  rowsLength: number;
  setRowsPerPage: (value: number) => void;
  setPage: (value: number) => void;
}

export function Pagination(props: Props) {
  const { setRowsPerPage, setPage, page, rowsPerPage, rowsLength } = props;

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  return (
    <TablePagination
      rowsPerPageOptions={[5, 10]}
      component="div"
      count={rowsLength}
      rowsPerPage={rowsPerPage}
      page={page}
      onPageChange={handleChangePage}
      onRowsPerPageChange={handleChangeRowsPerPage}
    />
  );
}
