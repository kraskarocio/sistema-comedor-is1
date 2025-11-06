import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import StorefrontIcon from "@mui/icons-material/Storefront";

import type { TopBarItem } from "@/components/TopBar/TopBarItem";
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';

export const DEFAULT_TOPBAR_ITEMS: TopBarItem[] = [
  {
    kind: "button",
    key: "main-menu",
    label: "Main Menu",
    to: "/menu",
    startIcon: <StorefrontIcon />,
    color: "inherit",
    variant: "text",
  },
  {
    kind: "button",
    key: "my-orders",
    label: "My orders",
    to: "/my_orders",
    startIcon: <ReceiptLongIcon />,
    color: "inherit",
    variant: "text",
  },
  {
    kind: "icon",
    key: "cart",
    icon: <ShoppingCartOutlinedIcon />,
    "aria-label": "Open cart",
    to: "/cart",
    color: "inherit",
  },
];
