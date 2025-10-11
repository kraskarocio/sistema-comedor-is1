import { CircleUserRound, Coffee, CupSoda, ForkKnifeCrossed, Hamburger, Home } from "lucide-react";
import React from "react";

import styles from "./SideBar.module.css";
import { SideBarItem } from "./SideBarItem";

export function SideBar() {
  return (
    <nav className={styles.sidebar} data-sidebar aria-label="SideBar">
      <ul className={styles.sideBarList}>
        <SideBarItem href="/" Icon={Home} label="Home" match="prefix" />
        <SideBarItem href="/products" Icon={ForkKnifeCrossed} label="Combos" match="prefix" />
        <SideBarItem href="/products" Icon={Hamburger} label="Products" match="prefix" />
        <SideBarItem href="/products" Icon={Coffee} label="Coffee" match="prefix" />
        <SideBarItem href="/products" Icon={CupSoda} label="Drinks" match="prefix" />

        <li className={styles.spacer} aria-hidden />

        <SideBarItem href="/profile" Icon={CircleUserRound} label="Profile" match="prefix" />
      </ul>
    </nav>
  );
}
