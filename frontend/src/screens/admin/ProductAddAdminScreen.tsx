import { ButtonBack } from '@/components/ButtonBack/ButtonBack';
import { FormProduct } from '@/components/FormProduct/FormProduct';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { useProductCreate } from '@/services/ProductServices';

import { CardBox, CommonBox } from '../Styles';

export function ProductAddAdminScreen() {
  const { mutate, error } = useProductCreate();

  return (
    <CommonAdminLayout>
      <ButtonBack to="/admin/products" />
      <CommonBox style={{ padding: '1rem 0', minHeight: 'auto' }}>
        <CardBox>
          <FormProduct mode="create" title={'Add product'} onSubmit={mutate} submitError={error} />
        </CardBox>
      </CommonBox>
    </CommonAdminLayout>
  );
}
