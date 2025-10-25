import { CombosTable } from '@/components/ComboTable/ComboTable';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function ComboAdminScreen() {
  return (
    <CommonAdminLayout>
      <CombosTable />
    </CommonAdminLayout>
  );
}
