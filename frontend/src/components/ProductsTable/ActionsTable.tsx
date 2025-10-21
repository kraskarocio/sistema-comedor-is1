import DeleteIcon from '@mui/icons-material/Delete';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import { Button, Modal, TableCell } from '@mui/material';
import { useState } from 'react';

import { ProductForTable } from '@/models/ProductsAdmin';
import { ProductEditAdminScreen } from '@/screens/ProductEditAdminScreen';

interface ActionsTableProps {
  row: ProductForTable;
}

export function ActionsTable({ row }: ActionsTableProps) {
  const [open, setOpen] = useState(false);

  const handleEdit = () => {
    handleOpen();
  };

  const handleDelete = () => {
    console.log('eliminar', row);
  };

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  return (
    <>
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
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        open={open}
        onClose={handleClose}
        closeAfterTransition
        slotProps={{
          backdrop: {
            timeout: 500,
          },
        }}
      >
        <ProductEditAdminScreen product={row} />
      </Modal>
    </>
  );
}
