import { createTheme } from '@mui/material/styles';

/** C3 `rounded-xs` — all outlined inputs/selects match native `formFieldStyles` fields. */
export const PARKSMART_FORM_BORDER_RADIUS_PX = 2;

/** Slate/black accent; MUI `primary` is NOT used for filled CTAs. */
export function createParkSmartMuiTheme(dark: boolean) {
  const accent = dark ? '#e2e8f0' : '#0f172a';
  const border = dark ? '#334155' : '#e2e8f0';
  const paper = dark ? '#0f172a' : '#ffffff';
  const hover = dark ? 'rgba(255,255,255,0.06)' : 'rgba(15, 23, 42, 0.04)';

  return createTheme({
    palette: {
      mode: dark ? 'dark' : 'light',
      primary: {
        main: accent,
      },
      error: {
        main: '#dc2626',
      },
      background: {
        default: dark ? '#020617' : '#f8fafc',
        paper,
      },
      text: {
        primary: dark ? '#f1f5f9' : '#0f172a',
        secondary: dark ? '#94a3b8' : '#64748b',
      },
    },
    typography: {
      fontFamily: 'Roboto, system-ui, sans-serif',
    },
    shape: {
      borderRadius: PARKSMART_FORM_BORDER_RADIUS_PX,
    },
    components: {
      MuiTextField: {
        defaultProps: {
          variant: 'outlined',
          fullWidth: true,
        },
      },
      MuiFormControl: {
        defaultProps: {
          variant: 'outlined',
          fullWidth: true,
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: PARKSMART_FORM_BORDER_RADIUS_PX,
            backgroundColor: paper,
            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
              borderColor: accent,
              borderWidth: '1px',
            },
          },
          notchedOutline: {
            borderColor: border,
            borderRadius: PARKSMART_FORM_BORDER_RADIUS_PX,
          },
          input: {
            borderRadius: 0,
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            backgroundColor: 'transparent',
            '&.Mui-focused': {
              color: accent,
            },
          },
        },
      },
      MuiFormLabel: {
        styleOverrides: {
          root: {
            '&.Mui-focused': {
              color: accent,
            },
          },
        },
      },
      MuiButton: {
        defaultProps: {
          disableElevation: true,
        },
        styleOverrides: {
          root: {
            textTransform: 'none',
          },
          contained: {
            backgroundColor: paper,
            color: dark ? '#f1f5f9' : '#0f172a',
            border: `1px solid ${border}`,
            boxShadow: 'none',
            '&:hover': {
              backgroundColor: hover,
              boxShadow: 'none',
            },
          },
          containedPrimary: {
            backgroundColor: paper,
            color: dark ? '#f1f5f9' : '#0f172a',
            border: `1px solid ${border}`,
            '&:hover': {
              backgroundColor: hover,
            },
          },
          outlined: {
            borderColor: border,
            color: dark ? '#f1f5f9' : '#0f172a',
            '&:hover': {
              backgroundColor: hover,
              borderColor: border,
            },
          },
        },
      },
    },
  });
}