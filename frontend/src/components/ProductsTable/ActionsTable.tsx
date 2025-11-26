/* eslint-disable @typescript-eslint/no-explicit-any */
import DeleteIcon from '@mui/icons-material/Delete';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import { Button, Dialog, Grid, Modal, TableCell } from '@mui/material';
import { useState } from 'react';

import { EntityType } from '@/common/constants';

import { ConfirmDelete } from '../ConfirmDelete/ConfirmDelete';

interface ActionsTableProps<T> {
  typeItem: EntityType;
  row: T;
  EditComponent: React.ComponentType<{
    item: T;
    onClose: () => void;
    onSuccess?: () => void;
    onError?: (err?: any) => void;
  }>;
  onDelete: (item: T, options?: { onSuccess?: () => void; onError?: (err: Error) => void }) => void;
  showSnackbar: (message: string, severity?: 'success' | 'error' | 'info' | 'warning') => void;
}

export function ActionsTable<T>({ typeItem, row, EditComponent, onDelete, showSnackbar }: ActionsTableProps<T>) {
  const [openModalEdit, setOpenModalEdit] = useState(false);
  const [openModalDelete, setOpenModalDelete] = useState(false);

  const handleDelete = () => {
    onDelete(row, {
      onSuccess: () => {
        showSnackbar(`${typeItem} deleted successfully.`, 'success');
        setOpenModalDelete(false);
      },
      onError: (err: any) => {
        const errorMessage = err?.detail || `Failed to delete ${typeItem}. Please try again.`;
        showSnackbar(errorMessage, 'error');
        setOpenModalDelete(false);
      },
    });
  };

  return (
    <>
      <TableCell align="right">
        <Grid display="flex" flexDirection="row" justifyContent="flex-end" gap="1rem">
          {typeItem !== 'employee' && (
            <Button
              variant="outlined"
              startIcon={<ModeEditIcon />}
              size="small"
              color="primary"
              onClick={() => setOpenModalEdit(true)}
            >
              Edit
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<DeleteIcon />}
            size="small"
            color="error"
            onClick={() => setOpenModalDelete(true)}
          >
            Delete
          </Button>
        </Grid>
      </TableCell>

      <Dialog
        open={openModalEdit}
        onClose={() => setOpenModalEdit(false)}
        scroll="body"
        PaperComponent={({ children }) => <>{children}</>}
        slotProps={{
          backdrop: {
            sx: {
              backdropFilter: 'blur(4px)',
            },
          },
          container: {
            sx: {
              display: 'flex',
            },
          },
        }}
      >
        <EditComponent
          item={row}
          onClose={() => setOpenModalEdit(false)}
          onSuccess={() => showSnackbar(`${typeItem} updated successfully.`, 'success')}
          onError={(err: any) => showSnackbar(err?.detail || 'Something went wrong. Please try again.', 'error')}
        />
      </Dialog>

      <Modal open={openModalDelete} onClose={() => setOpenModalDelete(false)}>
        <ConfirmDelete onClose={() => setOpenModalDelete(false)} typeItem={typeItem} onConfirm={handleDelete} />
      </Modal>
    </>
  );
}
