import MenuIcon from "@mui/icons-material/Menu";
import { AppBar, Box, IconButton, Stack, Toolbar, Typography } from "@mui/material";
import type { AppBarProps } from "@mui/material/AppBar";
import type { SxProps, Theme } from "@mui/material/styles";
import * as React from "react";

import { WouterLinkAdapter } from "@/router/WouterLinkAdapter";

import type { TopBarItem } from "./TopBarItem";
import { renderTopBarItem } from "./renderTopBarItem";

type TopBarProps = {
  title?: string;
  onMenuClick?: () => void;
  topbarItems?: TopBarItem[];
  rightNode?: React.ReactNode;
  LinkComponent?: React.ElementType;
  appBarSx?: SxProps<Theme>; // customize background, etc.
  color?: AppBarProps["color"]; // e.g., "primary" | "secondary" | "transparent"
  elevation?: AppBarProps["elevation"]; // shadow
  enableColorOnDark?: boolean;
};

export function TopBar({
  title = "App",
  onMenuClick,
  topbarItems: items = [],
  rightNode: right,
  LinkComponent = WouterLinkAdapter,
  appBarSx,
  color = "brand",
  elevation = 4,
  enableColorOnDark,
}: TopBarProps) {
  const baseSx: SxProps<Theme> = (t) => ({ zIndex: t.zIndex.drawer + 1 });
  const sxProp: SxProps<Theme> = appBarSx ? ([baseSx, appBarSx] as SxProps<Theme>) : baseSx;

  return (
    <AppBar position="fixed" color={color} elevation={elevation} enableColorOnDark={enableColorOnDark} sx={sxProp}>
      <Toolbar>
        <IconButton edge="start" color="inherit" aria-label="open navigation" onClick={onMenuClick} sx={{ mr: 2 }}>
          <MenuIcon />
        </IconButton>

        <Typography variant="h6" noWrap>
          {title}
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        {right ?? (
          <Stack direction="row" spacing={1} alignItems="center">
            {items.map((it) => renderTopBarItem(it, LinkComponent))}
          </Stack>
        )}
      </Toolbar>
    </AppBar>
  );
}
