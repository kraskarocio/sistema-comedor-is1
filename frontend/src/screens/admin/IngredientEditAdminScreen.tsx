import { BoxForModal } from '@/common/styles';
import { FeedbackSnackbar } from '@/components/FeedbackSnackbar/FeedbackSnackbar';
import IngredientForm from '@/components/IngredientForm/IngredientForm';
import { useFeedbackSnackbar } from '@/hooks/useFeedbackSnackbar';
import { Ingredient, IngredientUpdate } from '@/models/Ingredients';
import { useIngredientUpdate } from '@/services/IngredientService';

export function IngredientEditAdminScreen({ item, onClose }: { item: Ingredient; onClose: () => void }) {
  const { mutate, error } = useIngredientUpdate();
  const { snackbar, showSnackbar, handleClose } = useFeedbackSnackbar();

  const handleSubmit = (data: IngredientUpdate) => {
    mutate(data, {
      onSuccess: () => {
        showSnackbar('Ingredient updated successfully.', 'success');
        onClose();
      },
      onError: () => showSnackbar('Something went wrong. Please try again.', 'error'),
    });
  };

  return (
    <>
      <BoxForModal>
        <IngredientForm
          mode="edit"
          title="Edit ingredient"
          initialData={item}
          submitError={error}
          onSubmit={handleSubmit}
        />
      </BoxForModal>

      <FeedbackSnackbar
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={handleClose}
      />
    </>
  );
}
