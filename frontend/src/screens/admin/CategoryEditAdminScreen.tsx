import EditIcon from '@mui/icons-material/Edit';
import { Avatar, Box, Container, Paper, Typography } from '@mui/material';

import { FormCategory } from '@/components/FormCategory/FormCategory';
import { theme } from '@/config/theme';
import { Category, CategoryUpdate } from '@/models/Category';
import { useCategoryUpdate } from '@/services/CategoryServices';

export function CategoryEditAdminScreen({
  item,
  onClose,
  onSuccess,
  onError,
}: {
  item: Category;
  onClose: () => void;
  onSuccess?: () => void;
  onError?: (err: any) => void;
}) {
  const { mutate, error } = useCategoryUpdate();

  const handleSubmit = (data: CategoryUpdate) => {
    mutate(data, {
      onSuccess: () => {
        onSuccess?.();
        onClose();
      },
      onError: (err: any) => {
        onError?.(err);
        onClose();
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
        overflow: 'auto',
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
          Edit category
        </Typography>
        <Typography
          variant="subtitle1"
          sx={{
            color: theme.palette.text.secondary,
            mb: 3,
          }}
        >
          Update the category details below
        </Typography>
        <Box mt={2}>
          <FormCategory
            mode="edit"
            title="Edit category"
            initialData={item}
            submitError={error}
            onSubmit={handleSubmit}
          />
        </Box>
      </Paper>
    </Container>
  );
}
