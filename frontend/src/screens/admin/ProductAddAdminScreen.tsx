import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { FormProduct } from '@/components/FormProduct/FormProduct';
import { TopBar } from '@/components/TopBar/TopBar';
import { useProductCreate } from '@/services/ProductServices';

import { CardBox, CommonBox } from '../Styles';

export function ProductAddAdminScreen() {
  const { mutate, error } = useProductCreate();

  return (
    <CommonLayout>
      <TopBar />
      <CommonBox style={{ padding: '2rem 0' }}>
        <CardBox>
          <FormProduct mode="create" title={'Add product'} onSubmit={mutate} submitError={error} />
        </CardBox>
      </CommonBox>
    </CommonLayout>
  );
}
