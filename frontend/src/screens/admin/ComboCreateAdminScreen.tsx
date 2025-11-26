import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { Avatar, Box, Paper, Typography } from '@mui/material';
import { useRef } from 'react';

import { FormRef } from '@/common/constants';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { FormCombo } from '@/components/FormCombo/FormCombo';
import { theme } from '@/config/theme';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { ScreenAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { ComboCreate } from '@/models/Combo';
import { useComboCreate } from '@/services/ComboServices';

export function ComboCreateAdminScreen() {
  const { mutate, error } = useComboCreate();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const formRef = useRef<FormRef>(null);

  const handleSubmit = (data: ComboCreate) => {
    mutate(data, {
      onSuccess: () => {
        showSnackbar('Combo created successfully.', 'success');
        formRef.current?.reset();
      },
      onError: (err: any) => {
        showSnackbar(err?.detail || 'Something went wrong. Please try again.', 'error');
      },
    });
  };

  return (
    <>
      <ScreenAdminLayout>
        <Paper
          elevation={6}
          sx={{
            mt: 3,
            p: 4,
            borderRadius: 4,
            textAlign: 'center',
            width: '100%',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Avatar
            sx={{
              m: '0 auto 1rem',
              bgcolor: theme.palette.turquoise.main,
              width: 56,
              height: 56,
            }}
          >
            <AddCircleOutlineIcon fontSize="medium" />
          </Avatar>
          <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
            Add combo
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              color: theme.palette.text.secondary,
              mb: 3,
            }}
          >
            Fill out the form below to register a new combo
          </Typography>
          <Box mt={2}>
            <FormCombo ref={formRef} mode="create" title="Add combo" onSubmit={handleSubmit} submitError={error} />
          </Box>
        </Paper>
      </ScreenAdminLayout>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </>
  );
}
