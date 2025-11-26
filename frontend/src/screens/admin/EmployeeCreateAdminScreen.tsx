import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { Avatar, Box, Paper, Typography } from '@mui/material';
import { useRef } from 'react';

import { FormRef, UserRole } from '@/common/constants';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import FormUser from '@/components/FormUser/FormUser';
import { theme } from '@/config/theme';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { ScreenAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { UserCreate } from '@/models/User';
import { useUserCreate } from '@/services/UserServices';

export function EmployeeCreateAdminScreen() {
  const { mutate, error } = useUserCreate();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const formRef = useRef<FormRef>(null);

  const handleSubmit = (data: UserCreate) => {
    mutate(data, {
      onSuccess: () => {
        showSnackbar('Employee created successfully.', 'success');
        formRef.current?.reset();
      },
      onError: (err: any) => showSnackbar(err?.detail || 'Something went wrong. Please try again.', 'error'),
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
            Add employee
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              color: theme.palette.text.secondary,
              mb: 3,
            }}
          >
            Fill out the form below to register a new employee
          </Typography>
          <Box mt={2}>
            <FormUser
              ref={formRef}
              mode="create"
              onSubmit={handleSubmit}
              submitError={error}
              role={UserRole.EMPLOYEE}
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
