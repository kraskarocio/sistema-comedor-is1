import { Box, Paper, Typography } from '@mui/material';
import { useRef } from 'react';

import { FormRef } from '@/common/constants';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { theme } from '@/config/theme';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { ScreenAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { useCategoryCreate } from '@/services/CategoryServices';
import { FormCategory } from '@/components/FormCategory/FormCategory';
import { CategoryCreate } from '@/models/Category';

export function CategoryCreateAdminScreen() {
  const { mutate, error } = useCategoryCreate();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const formRef = useRef<FormRef>(null);

  const handleSubmit = (data: CategoryCreate) => {
    mutate(data, {
      onSuccess: () => {
        showSnackbar('Category created successfully.', 'success');
        formRef.current?.reset();
      },
      onError: () => showSnackbar('Something went wrong. Please try again.', 'error'),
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
          <Typography
            variant="subtitle1"
            sx={{
              color: theme.palette.text.secondary,
              mb: 3,
            }}
          >
            Enter the name of the category
          </Typography>
          <Box mt={2}>
            <FormCategory
              ref={formRef}
              mode="create"
              onSubmit={handleSubmit}
              submitError={error}
            />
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
