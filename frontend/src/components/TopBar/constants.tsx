import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import StorefrontIcon from '@mui/icons-material/Storefront';

import { UserRole } from '@/common/constants';

interface TopbarLink {
  label: string;
  path: string;
  icon?: React.ReactElement;
}

interface TopbarConfig {
  title: string;
  links: TopbarLink[];
  showMenu?: boolean;
}

export const TOPBAR_CONFIG_BY_ROLE: Record<UserRole, TopbarConfig> = {
  ROLE_ADMIN: {
    title: 'Admin',
    links: [
      { label: 'Add New Employee', path: '/admin/employees/add' },
      { label: 'Add New Combo', path: '/admin/combos/add' },
      { label: 'Add New Ingredient', path: '/admin/ingredients/add' },
      { label: 'Add New Product', path: '/admin/products/add' },
      { label: 'Add New Promotion', path: '/admin/promotions/add' },
      { label: 'Add New Category', path: '/admin/categories/add' },
    ],
  },
  ROLE_EMPLOYEE: {
    title: 'Employee',
    links: [{ label: 'Orders', path: '/employee/orders' }],
  },
  ROLE_USER: {
    title: 'User',
    links: [
      { label: 'PRODUCTS', path: '/products', icon: <StorefrontIcon /> },
      { label: 'CART', path: '/cart', icon: <ShoppingCartOutlinedIcon /> },
    ],
    showMenu: true,
  },
};
