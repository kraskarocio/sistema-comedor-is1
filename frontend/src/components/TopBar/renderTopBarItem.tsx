import { Box, Button, IconButton } from "@mui/material";
import * as React from "react";

import type { TopBarItem } from "./TopBarItem";

export const isInternal = <T extends object>(x: T): x is T & { to: string; replace?: boolean } =>
  typeof (x as { to?: unknown }).to === "string";

export const isExternal = <T extends object>(x: T): x is T & { href: string; external?: boolean } =>
  typeof (x as { href?: unknown }).href === "string";

export function renderTopBarItem(it: TopBarItem, LinkComponent: React.ElementType): React.ReactNode {
  if (it.hidden) return null;

  switch (it.kind) {
    case "button": {
      if (isInternal(it)) {
        return (
          <Button
            key={it.key}
            component={LinkComponent}
            to={it.to}
            replace={it.replace}
            color={it.color ?? "inherit"}
            variant={it.variant ?? "text"}
            size={it.size ?? "medium"}
            startIcon={it.startIcon}
            endIcon={it.endIcon}
            sx={it.sx}
            disabled={it.disabled}
          >
            {it.label}
          </Button>
        );
      }
      if (isExternal(it)) {
        return (
          <Button
            key={it.key}
            component="a"
            href={it.href}
            target={it.external ? "_blank" : undefined}
            rel={it.external ? "noopener noreferrer" : undefined}
            color={it.color ?? "inherit"}
            variant={it.variant ?? "text"}
            size={it.size ?? "medium"}
            startIcon={it.startIcon}
            endIcon={it.endIcon}
            sx={it.sx}
            disabled={it.disabled}
          >
            {it.label}
          </Button>
        );
      }
      // click-only
      return (
        <Button
          key={it.key}
          onClick={it.onClick}
          color={it.color ?? "inherit"}
          variant={it.variant ?? "text"}
          size={it.size ?? "medium"}
          startIcon={it.startIcon}
          endIcon={it.endIcon}
          sx={it.sx}
          disabled={it.disabled}
        >
          {it.label}
        </Button>
      );
    }

    case "icon": {
      if (isInternal(it)) {
        return (
          <IconButton
            key={it.key}
            component={LinkComponent}
            to={it.to}
            replace={it.replace}
            color={it.color ?? "inherit"}
            size={it.size ?? "medium"}
            aria-label={it["aria-label"]}
            sx={it.sx}
            disabled={it.disabled}
          >
            {it.icon}
          </IconButton>
        );
      }
      if (isExternal(it)) {
        return (
          <IconButton
            key={it.key}
            component="a"
            href={it.href}
            target={it.external ? "_blank" : undefined}
            rel={it.external ? "noopener noreferrer" : undefined}
            color={it.color ?? "inherit"}
            size={it.size ?? "medium"}
            aria-label={it["aria-label"]}
            sx={it.sx}
            disabled={it.disabled}
          >
            {it.icon}
          </IconButton>
        );
      }
      // click-only
      return (
        <IconButton
          key={it.key}
          onClick={it.onClick}
          color={it.color ?? "inherit"}
          size={it.size ?? "medium"}
          aria-label={it["aria-label"]}
          sx={it.sx}
          disabled={it.disabled}
        >
          {it.icon}
        </IconButton>
      );
    }

    case "custom":
      return (
        <Box key={it.key} sx={it.sx}>
          {it.node}
        </Box>
      );
  }
}
