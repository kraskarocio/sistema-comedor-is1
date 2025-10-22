import { AddProduct } from '@/components/AddProduct/AddProduct';
import { ProductAdmin } from '@/models/Product';
import { useEditProduct } from '@/services/ProductServices';

import { CardBox } from './Styles';

export function ProductEditAdminScreen({ product }: { product: ProductAdmin }) {
  const { mutate, error } = useEditProduct();

  return (
    <CardBox>
      <AddProduct
        onSubmit={mutate}
        submitError={error}
        initialData={{
          name: product.name,
          description: product.description,
          imageUrl: product.urlImage,
          price: product.price,
          ingredients: product.ingredients.map((ing) => ({
            ingredientId: ing.ingredientId,
            name: ing.name ?? '', // asegurás que sea string
            quantity: ing.quantity,
          })),
        }}
      />
    </CardBox>
  );
}
