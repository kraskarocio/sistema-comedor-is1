import DeleteIcon from '@mui/icons-material/Delete';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import { Button, TableCell } from '@mui/material';

import { ProductForTable } from '@/models/ProductsAdmin';

interface ActionsTableProps {
  row: ProductForTable;
}

export function ActionsTable(row: ActionsTableProps) {
  const handleEdit = () => {
    console.log('editar', row);
  };

  const handleDelete = () => {
    console.log('eliminar', row);
  };

  return (
    <TableCell align="right">
      <Button
        variant="outlined"
        startIcon={<ModeEditIcon />}
        size="small"
        color="primary"
        onClick={() => handleEdit()}
        sx={{ mr: 1 }}
      >
        Edit
      </Button>
      <Button variant="outlined" startIcon={<DeleteIcon />} size="small" color="error" onClick={() => handleDelete()}>
        Delete
      </Button>
    </TableCell>
  );
}
