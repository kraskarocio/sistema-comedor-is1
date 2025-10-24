import { CommonLayout } from '@/components/CommonLayout/CommonLayout';
import { TopBar } from '@/components/TopBar/TopBarV2';
import { useIngredientCreate } from '@/services/IngredientService';

import IngredientForm from '../../components/IngredientForm/IngredientForm';
import { CardBox, CommonBox } from '../Styles';

export default function AdminIngredientAddScreen() {
  const { mutate, error } = useIngredientCreate();

  return (
    <CommonLayout>
      <TopBar />
      <CommonBox style={{ padding: '2rem 0' }}>
        <CardBox>
          <IngredientForm mode="create" title="Add ingredient" onSubmit={mutate} submitError={error} />
        </CardBox>
      </CommonBox>
    </CommonLayout>
  );
}
