import { Box, Container, Paper, Typography } from '@mui/material';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'wouter';

import { FormRef, UserRole } from '@/common/constants';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { ErrorDialog } from '@/components/Dialog/ErrorDialog/ErrorDialog';
import { SuccessDialog } from '@/components/Dialog/SuccessDialog/SuccessDialog';
import FormUser from '@/components/FormUser/FormUser';
import { theme } from '@/config/theme';
import { UserCreate } from '@/models/User';
import { useUserCreate } from '@/services/UserServices';

export const SignupScreen = () => {
  const { mutate, isSuccess, error, isPending } = useUserCreate();
  const formRef = useRef<FormRef>(null);
  const [, setLocation] = useLocation();
  const [openSuccess, setOpenSuccess] = useState(false);
  const [openError, setOpenError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = (data: UserCreate) => {
    mutate(data, {
      onSuccess: () => {
        setOpenSuccess(true);
        formRef.current?.reset();
      },
      onError: (error) => {
        setErrorMessage((error as any)?.detail || error.message);
        setOpenError(true);
      },
    });
  };

  useEffect(() => {
    if (isSuccess && openSuccess) {
      const timer = setTimeout(() => {
        setOpenSuccess(false);
        setLocation('/login');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess, openSuccess, setLocation]);

  return (
    <CommonLayout>
      <Container maxWidth="md" style={{ padding: '2rem 0' }}>
        <Box sx={{ pb: 2 }}>
          <ButtonBack style={{ backgroundColor: '#29c5b6ff' }} to="/login" label="Back to Login" />
        </Box>
        <Paper
          elevation={6}
          sx={{
            p: 4,
            borderRadius: 4,
            textAlign: 'center',
            backdropFilter: 'blur(8px)',
          }}
        >
          <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
            Create Account
          </Typography>
          <Typography
            variant="subtitle1"
            sx={{
              color: theme.palette.text.secondary,
              mb: 3,
            }}
          >
            Please enter your details
          </Typography>
          <FormUser
            ref={formRef}
            mode="create"
            onSubmit={handleSubmit}
            submitError={error}
            role={UserRole.USER}
            isLoading={isPending}
            submitLabel="Sign Up"
          />
        </Paper>
      </Container>
      <SuccessDialog open={openSuccess} onClose={() => setOpenSuccess(false)} />
      <ErrorDialog
        open={openError}
        onClose={() => setOpenError(false)}
        message={errorMessage ? errorMessage : 'An unknown error occurred.'}
      />
    </CommonLayout>
  );
};
