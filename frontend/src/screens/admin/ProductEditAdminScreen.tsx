/* import { FormProduct } from '@/components/FormProduct/FormProduct';
import { ProductDTO } from '@/models/ProductDTO';
import { useEditProduct } from '@/services/ProductServices';

import { CardBox } from '../Styles';

export function ProductEditAdminScreen({ product }: { product: ProductDTO }) {
  const { mutate, error } = useEditProduct();

  return (
    <CardBox>
      <FormProduct
        onSubmit={mutate}
        submitError={error}
        initialData={{
          name: product.name,
          description: product.description,
          imageUrl: product.urlImage,
          price: product.price,
          ingredients: product.ingredients.map((ing) => ({
            ingredientId: ing.ingredientId,
            name: ing.ingredientName ?? '',
            quantity: ing.quantity,
          })),
        }}
      />
    </CardBox>
  );
}
 */