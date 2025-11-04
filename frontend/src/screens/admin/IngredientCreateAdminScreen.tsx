import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { Avatar, Box, Container, Paper, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useRef } from 'react';

import { FormRef } from '@/common/constants';
import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { ContainerBox } from '@/components/CommonLayout/CommonLayout.styles';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { IngredientCreate } from '@/models/Ingredients';
import { useIngredientCreate } from '@/services/IngredientService';

import IngredientForm from '../../components/IngredientForm/IngredientForm';

export function IngredientCreateAdminScreen() {
  const theme = useTheme();
  const { mutate, error } = useIngredientCreate();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();
  const formRef = useRef<FormRef>(null);

  const handleSubmit = (data: IngredientCreate) => {
    mutate(data, {
      onSuccess: () => {
        showSnackbar('Ingredient created successfully!', 'success');
        formRef.current?.reset();
      },
      onError: () => showSnackbar('Something went wrong. Please try again.', 'error'),
    });
  };

  return (
    <CommonAdminLayout>
      <ContainerBox>
        <Container
          component="main"
          maxWidth="sm"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            py: 6,
          }}
        >
          <ButtonBack to="/admin/ingredients" />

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
              Add Ingredient
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{
                color: theme.palette.text.secondary,
                mb: 3,
              }}
            >
              Fill out the form below to register a new ingredient
            </Typography>

            <Box mt={2}>
              <IngredientForm ref={formRef} mode="create" title="" onSubmit={handleSubmit} submitError={error} />
            </Box>
          </Paper>
        </Container>

        <FeedbackSnackbar
          open={snackbar.open}
          message={snackbar.message}
          severity={snackbar.severity}
          onClose={handleClose}
        />
      </ContainerBox>
    </CommonAdminLayout>
  );
}
