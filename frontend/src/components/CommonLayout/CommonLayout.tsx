import React from "react";
import { ErrorBoundary } from "@/components/ErrorBoundary/ErrorBoundary";
import { ContainerBox } from "./CommonLayout.styles";
import { SideBar } from "../SideBar/SideBar";

export const CommonLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <ContainerBox data-testid="aca">
      <SideBar />
      <ErrorBoundary>{children}</ErrorBoundary>
    </ContainerBox>
  );
};
