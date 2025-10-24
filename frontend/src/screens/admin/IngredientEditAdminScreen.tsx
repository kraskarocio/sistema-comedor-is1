import IngredientForm from '@/components/IngredientForm/IngredientForm';
import { Ingredient } from '@/models/Ingredients';
import { useIngredientUpdate } from '@/services/IngredientService';

import { CardBox } from '../Styles';

export function IngredientEditAdminScreen(ingredient: Ingredient) {
  const { mutate, error } = useIngredientUpdate();

  return (
    <CardBox>
      <IngredientForm
        mode="edit"
        title="Edit ingredient"
        onSubmit={mutate}
        submitError={error}
        initialData={ingredient}
      />
    </CardBox>
  );
}
