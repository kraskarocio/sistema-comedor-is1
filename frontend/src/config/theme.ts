import type { PaletteMode } from '@mui/material';
import { alpha, createTheme } from '@mui/material/styles';

declare module '@mui/material/styles' {
  interface Palette {
    brand: Palette['primary'];
    turquoise: {
      main: string;
      light: string;
      dark: string;
      contrastText: string;
      gradient: string;
      gradientDark: string;
      turquoiseBlur: string;
      successDark: string;
      errorDark: string;
    };
  }

  interface PaletteOptions {
    brand?: PaletteOptions['primary'];
    turquoise?: {
      main: string;
      light: string;
      dark: string;
      contrastText: string;
      gradient: string;
      gradientDark: string;
      turquoiseBlur: string;
      successDark: string;
      errorDark: string
    };
  }

  interface TypographyPropsColorOverrides {
    brand: true;
    turquoise: true;
  }

  interface AppBarPropsColorOverrides {
    brand: true;
    turquoise: true;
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

export const makeTheme = (mode: PaletteMode = 'dark') =>
  createTheme({
    palette: {
      mode,
      brand:
        mode === 'dark'
          ? {
            main: '#111827',
            dark: '#0b1220',
            light: '#334155',
            contrastText: '#f8fafc',
          }
          : {
            main: '#1e40af',
            dark: '#1d4ed8',
            light: '#93c5fd',
            contrastText: '#ffffff',
          },

      turquoise: {
        main: '#00bfa5',
        light: '#4dd0e1',
        dark: '#009e8f',
        contrastText: '#ffffff',
        gradient: 'linear-gradient(135deg, #1f847aff 0%, #034f59ff 100%)',
        gradientDark: 'linear-gradient(135deg, #093733ff 0%, #00171bff 100%)',
        turquoiseBlur: 'rgba(34, 224, 199, 0.4)',
        successDark: '#03320fff',
        errorDark: '#330303ff',
      },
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

export const theme = makeTheme('dark');
