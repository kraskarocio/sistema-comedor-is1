import { FormProduct } from '@/components/FormProduct/FormProduct';
import { Product } from '@/models/Product';
import { useProductUpdate } from '@/services/ProductServices';

import { CardBox } from '../Styles';

export function ProductEditAdminScreen(product: Product) {
  const { mutate, error } = useProductUpdate();

  return (
    <CardBox>
      <FormProduct title="product" mode="edit" onSubmit={mutate} submitError={error} initialData={product} />
    </CardBox>
  );
}
