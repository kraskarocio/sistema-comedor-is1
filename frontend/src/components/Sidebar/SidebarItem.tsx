import React from "react";
import { Link, useLocation } from "wouter";

import styles from "./Sidebar.module.css";

type MatchMode = "exact" | "prefix";

type SidebarItemProps = {
  href: string;
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  label: string;
  match?: MatchMode; // "prefix" highlights /products and /products/123
};

