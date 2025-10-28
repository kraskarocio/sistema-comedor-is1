import { BoxForModal } from '@/common/styles';
import { FormProduct } from '@/components/FormProduct/FormProduct';
import { Product, ProductUpdate } from '@/models/Product';
import { useProductUpdate } from '@/services/ProductServices';

export function ProductEditAdminScreen({
  item,
  onClose,
  onSuccess,
  onError,
}: {
  item: Product;
  onClose: () => void;
  onSuccess?: () => void;
  onError?: () => void;
}) {
  const { mutate, error } = useProductUpdate();

  const handleSubmit = (data: ProductUpdate) => {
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
      <FormProduct mode="edit" title="Edit product" initialData={item} submitError={error} onSubmit={handleSubmit} />
    </BoxForModal>
  );
}
