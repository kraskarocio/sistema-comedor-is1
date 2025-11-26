import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Typography } from '@mui/material';
import { useState } from 'react';

type Props = {
  title: string;
  items: any[];
};

export function ItemsModal({ title, items }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outlined" size="small" onClick={() => setOpen(true)}>
        View
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{title}</DialogTitle>
        <DialogContent dividers>
          <Box display="flex" flexDirection="column" gap={2}>
            {items.map((item, index) => (
              <Box key={item.id}>
                <Typography variant="body1" sx={{ mb: 1, fontWeight: 500 }}>
                  {item.ingredientName || item.productName} × {item.quantity}
                </Typography>
                {index < items.length - 1 && <Divider sx={{ my: 1 }} />}
              </Box>
            ))}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)} variant="contained">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
