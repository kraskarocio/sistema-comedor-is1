import styles from './CategoryBadge.module.css';

type Category = 'burger' | 'pizza' | 'coffee' | 'drink' | 'salad' | 'dessert' | 'side';

type Props = {
  category: Category;
  className?: string;
};

const LABEL: Record<Category, string> = {
  burger: 'Burger',
  pizza: 'Pizza',
  coffee: 'Coffee',
  drink: 'Drink',
  salad: 'Salad',
  dessert: 'Dessert',
  side: 'Side',
};

export function CategoryBadge({ category, className }: Props) {
  return <span className={`${styles.badge} ${className ?? ''}`}>{LABEL[category]}</span>;
}
