import type { Product } from "../../models/Product";
import styles from "./CategoryBadge.module.css";

type Props = {
  category: Product["category"];
  className?: string;
};

const LABEL: Record<Product["category"], string> = {
  burger: "Burger",
  pizza: "Pizza",
  coffee: "Coffee",
  drink: "Drink",
  salad: "Salad",
  dessert: "Dessert",
  side: "Side",
};

export function CategoryBadge({ category, className }: Props) {
  return <span className={`${styles.badge} ${className ?? ""}`}>{LABEL[category]}</span>;
}
