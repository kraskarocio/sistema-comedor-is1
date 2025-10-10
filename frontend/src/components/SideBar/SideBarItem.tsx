import React from "react";
import { Link, useLocation } from "wouter";

import styles from "./SideBar.module.css";

type MatchMode = "exact" | "prefix";

type SideBarItemProps = {
  href: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  match?: MatchMode; // "prefix" highlights /products and /products/123
};

export function SideBarItem({ href, Icon, label, match = "prefix" }: SideBarItemProps) {
  const [location] = useLocation();

  const isActive = match === "exact" ? location === href : location === href || location.startsWith(href + "/");

  return (
    <li className={isActive ? styles.active : undefined}>
      <Link href={href} className={styles.sidebarItem} aria-current={isActive ? "page" : undefined}>
        <span className={styles.sidebarItemIcon} aria-hidden>
          <Icon aria-hidden focusable="false" className="icon" />
        </span>
        <span className={styles.sidebarItemLabel}>{label}</span>
      </Link>
    </li>
  );
}
