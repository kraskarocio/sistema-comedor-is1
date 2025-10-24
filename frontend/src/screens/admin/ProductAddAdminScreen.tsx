import { FormProduct } from '@/components/AddProduct/AddProduct';
import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { TopBar } from '@/components/TopBar/TopBar';
import { useAddProducts } from '@/services/ProductServices';
import { CardBox, CommonBox } from '../Styles';


export function ProductAddAdminScreen() {
  const { mutate, error } = useAddProducts();

  return (
    <CommonLayout>
      <TopBar />
      <CommonBox style={{ padding: '2rem 0' }}>
        <CardBox>
          <FormProduct onSubmit={mutate} submitError={error} />
        </CardBox>
      </CommonBox>
    </CommonLayout>
  );
}
