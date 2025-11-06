import DeleteIcon from '@mui/icons-material/Delete';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import { Button, Dialog, Grid, Modal, TableCell } from '@mui/material';
import { useState } from 'react';

import { EntityType } from '@/common/constants';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';

import { ConfirmDelete } from '../ConfirmDelete/ConfirmDelete';

interface ActionsTableProps<T> {
  typeItem: EntityType;
  row: T;
  EditComponent: React.ComponentType<{
    item: T;
    onClose: () => void;
    onSuccess?: () => void;
    onError?: () => void;
  }>;
  onDelete: (item: T, options?: { onSuccess?: () => void; onError?: (err: Error) => void }) => void;
}

export function ActionsTable<T>({ typeItem, row, EditComponent, onDelete }: ActionsTableProps<T>) {
  const [openModalEdit, setOpenModalEdit] = useState(false);
  const [openModalDelete, setOpenModalDelete] = useState(false);
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

  const handleDelete = () => {
    onDelete(row, {
      onSuccess: () => {
        showSnackbar(`${typeItem} deleted successfully.`, 'success');
        setOpenModalDelete(false);
      },
      onError: () => {
        showSnackbar('Something went wrong. Please try again.', 'error');
        // showSnackbar(`Failed to delete ${typeItem}. ${error.message}`, 'error');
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
        maxWidth={false}
        slotProps={{
          paper: {
            sx: {
              m: 0,
              p: 0,
              backgroundColor: 'transparent',
              boxShadow: 'none',
              borderRadius: 0,
            },
          },
          backdrop: {
            sx: {
              backdropFilter: 'blur(4px)',
            },
          },
        }}
      >
        <EditComponent
          item={row}
          onClose={() => setOpenModalEdit(false)}
          onSuccess={() => showSnackbar(`${typeItem} updated successfully.`, 'success')}
          onError={() => showSnackbar('Something went wrong. Please try again.', 'error')}
        />
      </Dialog>

      <Modal open={openModalDelete} onClose={() => setOpenModalDelete(false)}>
        <ConfirmDelete onClose={() => setOpenModalDelete(false)} typeItem={typeItem} onConfirm={handleDelete} />
      </Modal>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </>
  );
}
