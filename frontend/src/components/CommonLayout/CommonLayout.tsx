import React from "react";

import { ErrorBoundary } from "@/components/ErrorBoundary/ErrorBoundary";
import { SideBar } from "@/components/SideBar/SideBar";
import { TopBar } from "@/components/TopBar/TopBar";
import { useToken } from "@/services/TokenContext";

import styles from "./CommonLayout.module.css";

export const CommonLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <div className={styles.mainLayout}>
      <TopBar />
      <div className={styles.contentRow}>
        <SideBar />
        <div className={styles.body}>
          <ErrorBoundary>{children}</ErrorBoundary>
        </div>
      </div>
    </div>
  );
};
