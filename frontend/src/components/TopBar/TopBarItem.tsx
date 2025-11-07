// src/components/TopBar/types.ts
import type { ButtonProps, IconButtonProps } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
import * as React from 'react';

type BaseItem = {
  /** stable key for React lists */
  key: string;
  /** optional styles applied to the outer MUI component */
  sx?: SxProps<Theme>;
  /** hide this item (useful for auth-gated buttons) */
  hidden?: boolean;
};

type LinkTarget =
  | { to: string; replace?: boolean } // internal route via Wouter
  | { href: string; external?: boolean }; // external link

type ClickTarget = { onClick: React.MouseEventHandler };

type ActionTarget = LinkTarget | ClickTarget;

export type TopBarButtonItem = BaseItem &
  ActionTarget & {
    kind: 'button';
    label: string;
    startIcon?: React.ReactNode;
    endIcon?: React.ReactNode;
    color?: ButtonProps['color']; // e.g. "inherit" for AppBar
    variant?: ButtonProps['variant']; // "text" | "outlined" | "contained"
    size?: ButtonProps['size'];
    disabled?: boolean;
  };

export type TopBarIconItem = BaseItem &
  ActionTarget & {
    kind: 'icon';
    icon: React.ReactNode;
    'aria-label': string;
    color?: IconButtonProps['color'];
    size?: IconButtonProps['size'];
    disabled?: boolean;
  };

export type TopBarCustomItem = BaseItem & {
  kind: 'custom';
  node: React.ReactNode;
};

export type TopBarItem = TopBarButtonItem | TopBarIconItem | TopBarCustomItem;
