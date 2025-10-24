import { Link } from 'wouter';

import styles from './TopBar.module.css';

export function TopBar() {
  return (
    <nav className={styles.topBar} aria-label="Top bar">
      <ul className={styles.menu}>
        <li>
          <Link href="/admin-products-add">Add New Ingredient</Link>
        </li>
        <li>
          <Link href="/admin-products-add">Add New Product</Link>
        </li>
        <li>
          <Link href="/signup">Log out</Link>
        </li>
      </ul>
    </nav>
  );
}
