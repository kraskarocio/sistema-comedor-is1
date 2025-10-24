// config/theme.ts
import type { PaletteMode } from '@mui/material';
import { alpha, createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    brand: Palette['primary'];
  }
  interface PaletteOptions {
    brand?: PaletteOptions['primary'];
  }
}
declare module '@mui/material/AppBar' {
  interface AppBarPropsColorOverrides {
    brand: true;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsColorOverrides {
    brand: true;
  }
}

// If you already handle mode toggling elsewhere, keep your setup.
// Example factory (optional) to vary brand by mode:
export const makeTheme = (mode: PaletteMode = 'dark') =>
  createTheme({
    palette: {
      mode,
      brand:
        mode === 'dark'
          ? { main: '#111827', dark: '#0b1220', light: '#334155', contrastText: '#f8fafc' }
          : { main: '#1e40af', dark: '#1d4ed8', light: '#93c5fd', contrastText: '#ffffff' },
    },
    components: {
      MuiDrawer: {
        styleOverrides: {
          paper: ({ theme }) => ({
            backgroundColor: theme.palette.brand.main,
            color: theme.palette.brand.contrastText,
            borderRight: `1px solid ${alpha(theme.palette.brand.contrastText, 0.12)}`,
          }),
        },
      },
      //nicer selection on dark surface
      MuiListItemButton: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 8,
            '&.Mui-selected': {
              backgroundColor: alpha(theme.palette.brand.contrastText, 0.12),
            },
            '&.Mui-selected:hover': {
              backgroundColor: alpha(theme.palette.brand.contrastText, 0.18),
            },
            '&:hover': {
              backgroundColor: alpha(theme.palette.brand.contrastText, 0.06),
            },
          }),
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderColor: alpha(theme.palette.brand.contrastText, 0.12),
          }),
        },
      },
    },
  });

export const theme = makeTheme('dark'); // or "light"
