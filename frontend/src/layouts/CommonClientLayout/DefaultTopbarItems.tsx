import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import StorefrontIcon from '@mui/icons-material/Storefront';

import type { TopBarItem } from '@/components/TopBar/TopBarItem';

export const DEFAULT_TOPBAR_ITEMS: TopBarItem[] = [
  {
    kind: 'button',
    key: 'products',
    label: 'Products',
    to: '/products',
    startIcon: <StorefrontIcon />,
    color: 'inherit',
    variant: 'text',
  },
  {
    kind: 'icon',
    key: 'cart',
    icon: <ShoppingCartOutlinedIcon />,
    'aria-label': 'Open cart',
    to: '/cart',
    color: 'inherit',
  },
];
