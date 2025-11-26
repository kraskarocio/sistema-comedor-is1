import EditIcon from '@mui/icons-material/Edit';
import { Avatar, Box, Container, Paper, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useRef } from 'react';

import { FormRef } from '@/common/constants';
import IngredientForm from '@/components/IngredientForm/IngredientForm';
import { Ingredient, IngredientUpdate } from '@/models/Ingredients';
import { useIngredientUpdate } from '@/services/IngredientService';

export function IngredientEditAdminScreen({
  item,
  onClose,
  onSuccess,
  onError,
}: {
  item: Ingredient;
  onClose: () => void;
  onSuccess?: () => void;
  onError?: (err: any) => void;
}) {
  const theme = useTheme();
  const { mutate, error } = useIngredientUpdate();
  const formRef = useRef<FormRef>(null);

  const handleSubmit = (data: IngredientUpdate) => {
    mutate(data, {
      onSuccess: () => {
        onSuccess?.();
        onClose();
      },
      onError: (err: any) => {
        onError?.(err);
      },
    });
  };

  return (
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
          <EditIcon fontSize="medium" />
        </Avatar>

        <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.dark }}>
          Edit Ingredient
        </Typography>
        <Typography
          variant="subtitle1"
          sx={{
            color: theme.palette.text.secondary,
            mb: 3,
          }}
        >
          Update the ingredient details below
        </Typography>

        <Box mt={2}>
          <IngredientForm
            ref={formRef}
            mode="edit"
            title=""
            initialData={item}
            onSubmit={handleSubmit}
            submitError={error}
          />
        </Box>
      </Paper>
    </Container>
  );
}
