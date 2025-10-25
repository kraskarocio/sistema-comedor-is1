import DeleteIcon from '@mui/icons-material/Delete';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import { Button, Modal, TableCell } from '@mui/material';
import { useState } from 'react';

import { EntityType } from '@/common/constants';

import { ConfirmDelete } from '../ConfirmDelete/ConfirmDelete';

interface ActionsTableProps<T> {
  typeItem: EntityType;
  row: T;
  EditComponent: React.ComponentType<{ item: T; onClose: () => void }>;
  onDelete: (item: T) => void;
}

export function ActionsTable<T>({ typeItem, row, EditComponent, onDelete }: ActionsTableProps<T>) {
  const [openModalEdit, setOpenModalEdit] = useState(false);
  const [openModalDelete, setOpenModalDelete] = useState(false);

  return (
    <>
      <TableCell align="right">
        <Button
          variant="outlined"
          startIcon={<ModeEditIcon />}
          size="small"
          color="primary"
          onClick={() => {
            setOpenModalEdit(true);
          }}
        >
          Edit
        </Button>
        <Button
          variant="outlined"
          startIcon={<DeleteIcon />}
          size="small"
          color="error"
          onClick={() => setOpenModalDelete(true)}
        >
          Delete
        </Button>
      </TableCell>
      <Modal
        open={openModalEdit}
        onClose={() => {
          setOpenModalEdit(false);
        }}
        closeAfterTransition
      >
        <EditComponent
          item={row}
          onClose={() => {
            setOpenModalEdit(false);
          }}
        />
      </Modal>
      <Modal open={openModalDelete} onClose={() => setOpenModalDelete(false)} closeAfterTransition>
        <ConfirmDelete
          onClose={() => setOpenModalDelete(false)}
          typeItem={typeItem}
          onConfirm={() => {
            onDelete(row);
            setOpenModalDelete(false);
          }}
        />
      </Modal>
    </>
  );
}
