import { CakeSlice, CircleUserRound, Coffee, CupSoda, ForkKnifeCrossed, Hamburger, Home, Salad } from "lucide-react";

import styles from "./SideBar.module.css";
import { SideBarItem } from "./SideBarItem";

export function SideBar() {
  return (
    <nav className={styles.sidebar} data-sidebar aria-label="SideBar">
      <ul className={styles.sideBarList}>
        <SideBarItem href="/" Icon={Home} label="Home" match="prefix" />
        <SideBarItem href="/combos/" Icon={ForkKnifeCrossed} label="Combos" match="prefix" />
        <SideBarItem href="/products/" Icon={Hamburger} label="Products" match="prefix" />
        <SideBarItem href="/products/side" Icon={Salad} label="Side" match="prefix" />
        <SideBarItem href="/products/coffee" Icon={Coffee} label="Coffee" match="prefix" />
        <SideBarItem href="/products/dessert" Icon={CakeSlice} label="Dessert" match="prefix" />
        <SideBarItem href="/products/drink" Icon={CupSoda} label="Drink" match="prefix" />
        <SideBarItem href="/admin-products" Icon={CupSoda} label="Products Admin" match="prefix" />

        <li className={styles.spacer} aria-hidden />

        <SideBarItem href="/profile" Icon={CircleUserRound} label="Profile" match="prefix" />
      </ul>
    </nav>
  );
}
