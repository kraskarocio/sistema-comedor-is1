import DeleteIcon from '@mui/icons-material/Delete';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import { Button, Modal, TableCell } from '@mui/material';
import { useState } from 'react';

interface ActionsTableProps<T> {
  row: T;
  EditComponent: React.ComponentType<{ item: T; onClose: () => void }>;
  onDelete: (item: T) => void;
}

export function ActionsTable<T>({ row, EditComponent, onDelete }: ActionsTableProps<T>) {
  const [open, setOpen] = useState(false);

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
          onClick={handleOpen}
          sx={{ mr: 1 }}
        >
          Edit
        </Button>
        <Button variant="outlined" startIcon={<DeleteIcon />} size="small" color="error" onClick={() => onDelete(row)}>
          Delete
        </Button>
      </TableCell>
      <Modal open={open} onClose={handleClose} closeAfterTransition>
        <EditComponent item={row} onClose={handleClose} />
      </Modal>
    </>
  );
}
