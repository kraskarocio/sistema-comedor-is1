import { Box, Container, Paper, Typography } from '@mui/material';
import { useTheme } from '@mui/material/styles';

import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import { IngredientTable } from '@/components/IngredientTable/IngredientTable';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function IngredientAdminScreen() {
  const theme = useTheme();
  const { snackbar, handleClose } = useFeedbackSnackbar();

  return (
    <CommonAdminLayout>
      <Container
        component="main"
        maxWidth="lg"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          py: 6,
          alignItems: 'center',
        }}
      >
        <Box display="flex" justifyContent="space-between" width="100%" mb={3}>
          <ButtonBack to="/" />
        </Box>

        <Paper
          elevation={6}
          sx={{
            width: '100%',
            borderRadius: 4,
            p: 4,
            backdropFilter: 'blur(8px)',
          }}
        >
          <Box textAlign="center" mb={4}>
            <Typography fontWeight="bold" variant="h4" sx={{ color: theme.palette.turquoise.main }}>
              Ingredients Manager
            </Typography>
            <Typography variant="subtitle1" sx={{ color: theme.palette.text.secondary }}>
              View, edit or delete ingredients below
            </Typography>
          </Box>

          <IngredientTable />
        </Paper>
      </Container>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </CommonAdminLayout>
  );
}
