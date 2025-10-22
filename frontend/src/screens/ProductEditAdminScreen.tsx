import { AddProduct } from '@/components/AddProduct/AddProduct';
import { Product } from '@/models/Product';
import { useEditProduct } from '@/services/ProductServices';

import { CardBox } from './Styles';

export function ProductEditAdminScreen({ product }: { product: Product }) {
  const { mutate, error } = useEditProduct();

  return (
    <CardBox>
      <AddProduct
        onSubmit={mutate}
        submitError={error}
        initialData={{
          name: product.name,
          description: product.description,
          imageUrl: product.imageUrl,
          price: product.price,
          ingredients: product.ingredients,
        }}
      />
    </CardBox>
  );
}
