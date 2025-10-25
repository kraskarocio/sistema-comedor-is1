import { IngredientTable } from '@/components/IngredientTable/IngredientTable';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function IngredientAdminScreen() {
  return (
    <CommonAdminLayout>
      <IngredientTable />
    </CommonAdminLayout>
  );
}
