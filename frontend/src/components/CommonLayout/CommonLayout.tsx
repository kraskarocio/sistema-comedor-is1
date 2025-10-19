import React from 'react';

import { ErrorBoundary } from '@/components/ErrorBoundary/ErrorBoundary';

import { ContainerBox } from './CommonLayout.styles';

export const CommonLayout = ({ children }: React.PropsWithChildren) => {
  return (
    <ContainerBox>
      <ErrorBoundary>{children}</ErrorBoundary>
    </ContainerBox>
  );
};
