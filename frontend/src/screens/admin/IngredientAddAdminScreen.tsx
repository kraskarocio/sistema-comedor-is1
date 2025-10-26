import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';
import { useIngredientCreate } from '@/services/IngredientService';

import IngredientForm from '../../components/IngredientForm/IngredientForm';
import { CardBox, CommonBox } from '../Styles';

export default function AdminIngredientAddScreen() {
  const { mutate, error } = useIngredientCreate();

  return (
    <CommonAdminLayout>
      <CommonBox style={{ padding: '2rem 0', minHeight: 'auto' }}>
        <CardBox>
          <IngredientForm mode="create" title="Add ingredient" onSubmit={mutate} submitError={error} />
        </CardBox>
      </CommonBox>
    </CommonAdminLayout>
  );
}
