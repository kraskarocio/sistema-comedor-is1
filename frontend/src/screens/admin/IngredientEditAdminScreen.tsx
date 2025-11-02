import { BoxForModal } from '@/common/styles';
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
  onError?: () => void;
}) {
  const { mutate, error } = useIngredientUpdate();

  const handleSubmit = (data: IngredientUpdate) => {
    mutate(data, {
      onSuccess: () => {
        onSuccess?.();
        onClose();
      },
      onError: () => {
        onError?.();
      },
    });
  };

  return (
    <BoxForModal>
      <IngredientForm
        mode="edit"
        title="Edit ingredient"
        initialData={item}
        submitError={error}
        onSubmit={handleSubmit}
      />
    </BoxForModal>
  );
}
