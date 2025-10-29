import CategoryIcon from "@mui/icons-material/Category";
import FastfoodIcon from "@mui/icons-material/Fastfood";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import ListAltIcon from "@mui/icons-material/ListAlt";
import LocalOfferIcon from "@mui/icons-material/LocalOffer";

import { NavItem } from "@/components/SideBar/SideBarV2";

// 1) Hardcoded defaults (edit to taste)
export const DEFAULT_ITEMS: NavItem[] = [
  { label: "All Products", to: "/products", icon: <Inventory2Icon /> },
  { label: "Combos", to: "/combos", icon: <FastfoodIcon /> },
  { label: "Categories", to: "/categories", icon: <CategoryIcon /> },
  { label: "Promotions", to: "/promotions", icon: <LocalOfferIcon /> },
  { label: "Reports", to: "/reports", icon: <ListAltIcon /> },
];
