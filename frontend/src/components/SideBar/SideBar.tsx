import { Coffee, CupSoda, ForkKnifeCrossed, Hamburger, Home } from "lucide-react";
import React from "react";

import styles from "./Sidebar.module.css";
import { SidebarItem } from "./SidebarItem";

export function Sidebar() {
  return (
    <nav className={styles.sidebar} data-sidebar aria-label="Sidebar">
      <ul className={styles.sideBarList}>
        <SidebarItem href="/" Icon={Home} label="Home" match="prefix" />
        <SidebarItem href="/products" Icon={ForkKnifeCrossed} label="Combos" match="prefix" />
        <SidebarItem href="/products" Icon={Hamburger} label="Products" match="prefix" />
        <SidebarItem href="/products" Icon={Coffee} label="Coffee" match="prefix" />
        <SidebarItem href="/products" Icon={CupSoda} label="Drinks" match="prefix" />
      </ul>
    </nav>
  );
}
