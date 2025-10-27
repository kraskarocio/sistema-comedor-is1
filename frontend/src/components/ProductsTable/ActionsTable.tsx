import DeleteIcon from '@mui/icons-material/Delete';
import ModeEditIcon from '@mui/icons-material/ModeEdit';
import { Button, Grid, Modal, TableCell } from '@mui/material';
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
        <Grid
          justifySelf={'end'}
          display={'flex'}
          flexDirection={'row'}
          rowGap={'1rem'}
          data-testid="hola"
          gap={'1rem'}
        >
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
        </Grid>
      </TableCell>
      <Modal
        open={openModalEdit}
        onClose={() => {
          setOpenModalEdit(false);
        }}
      >
        <EditComponent
          item={row}
          onClose={() => {
            setOpenModalEdit(false);
          }}
        />
      </Modal>
      <Modal open={openModalDelete} onClose={() => setOpenModalDelete(false)}>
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
