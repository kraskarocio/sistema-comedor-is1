import { ProductsTable } from '@/components/ProductsTable/ProductsTable';
import { CommonAdminLayout } from '@/layouts/CommonAdminLayout/CommonAdminLayout';

export function ProductAdminScreen() {
  return (
    <CommonAdminLayout>
      <ProductsTable />
    </CommonAdminLayout>
  );
}
