import { Container } from '@mui/material';

import { useIngredientCreate } from '@/services/IngredientService';

import IngredientForm from '../../components/IngredientForm/IngredientForm';

export default function AdminIngredientAddScreen() {
  // const [, navigate] = useLocation();
  const { mutate, error } = useIngredientCreate();

  // const goToList = React.useCallback(() => {
  //   navigate('/admin/ingredients', { replace: true });
  // }, [navigate]);

  return (
    <Container sx={{ py: 4 }}>
      <IngredientForm title="Add ingredient" onSubmit={mutate} submitError={error} />
    </Container>
  );
}
