import { alpha, createTheme } from '@mui/material/styles';
import { webTheme } from '@ha/ui/web';

// Web family roles/actions come from @ha/ui/web (single source of truth,
// WEB-FAMILY-SPEC-20261216). Armorial is the light-shell violet product.
const roles = webTheme.roles.light;
const action = webTheme.products.armorial;
const type = webTheme.type;

// Product-specific values outside the shared web roles: teal inline links
// and the chip surface variant stay local by design.
const accentMain = '#006a6b';
const surfaceVariant = '#e7e0ec';

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: action.fill,
      dark: action.pressed,
      contrastText: action.label,
    },
    secondary: {
      main: accentMain,
    },
    success: {
      main: roles.success,
    },
    warning: {
      main: roles.warning,
    },
    error: {
      main: roles.error,
    },
    background: {
      default: roles.canvas,
      paper: roles.surface,
    },
    divider: roles.edge,
    text: {
      primary: roles.text,
      secondary: roles.textSecondary,
    },
  },
  shape: {
    borderRadius: 20,
  },
  typography: {
    fontFamily: webTheme.font.sans,
    // Display: clamp(44px, 7vw, 76px) / 800 / 1.05 / -0.035em, 36px on narrow.
    h1: {
      fontSize: type.display.size,
      fontWeight: type.display.weight,
      letterSpacing: type.display.tracking,
      lineHeight: type.display.lineHeight,
      '@media (max-width:599.95px)': {
        fontSize: type.display.narrowSize,
      },
    },
    // Page title role: 32/40 700 (h2/h4/h5 are used as page titles).
    h2: {
      fontSize: type.pageTitle.size,
      lineHeight: `${type.pageTitle.lineHeight}px`,
      fontWeight: type.pageTitle.weight,
      letterSpacing: 0,
    },
    h3: {
      fontSize: type.sectionTitle.size,
      lineHeight: `${type.sectionTitle.lineHeight}px`,
      fontWeight: type.sectionTitle.weight,
      letterSpacing: 0,
    },
    h4: {
      fontSize: type.pageTitle.size,
      lineHeight: `${type.pageTitle.lineHeight}px`,
      fontWeight: type.pageTitle.weight,
      letterSpacing: 0,
    },
    h5: {
      fontSize: type.pageTitle.size,
      lineHeight: `${type.pageTitle.lineHeight}px`,
      fontWeight: type.pageTitle.weight,
      letterSpacing: 0,
    },
    // Section title role: 20/28 600.
    h6: {
      fontSize: type.sectionTitle.size,
      lineHeight: `${type.sectionTitle.lineHeight}px`,
      fontWeight: type.sectionTitle.weight,
    },
    body1: {
      fontSize: type.body.size,
      lineHeight: `${type.body.lineHeight}px`,
    },
    body2: {
      fontSize: type.secondary.size,
      lineHeight: `${type.secondary.lineHeight}px`,
    },
    caption: {
      fontSize: type.headerDescription.size,
      lineHeight: `${type.headerDescription.lineHeight}px`,
    },
    button: {
      fontWeight: 500,
      letterSpacing: 0,
      textTransform: 'none',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: roles.canvas,
          backgroundImage: `linear-gradient(180deg, ${alpha(action.fill, webTheme.tint.percent / 100)} 0px, transparent ${webTheme.tint.height})`,
          backgroundAttachment: 'fixed',
        },
        '::selection': {
          backgroundColor: alpha(action.fill, 0.18),
          color: roles.text,
        },
        '*:focus-visible': {
          outline: `${webTheme.focus.width} solid ${action.fill}`,
          outlineOffset: webTheme.focus.offset,
        },
        // Chinese: headings line-height >= 1.25, body 1.6; no forced Latin
        // tracking on zh content (html lang is synced by src/i18n).
        'html[lang|="zh"] h1, html[lang|="zh"] h2, html[lang|="zh"] h3, html[lang|="zh"] h4, html[lang|="zh"] h5, html[lang|="zh"] h6': {
          lineHeight: type.zh.headingLineHeight,
          letterSpacing: 0,
        },
        'html[lang|="zh"] .MuiTypography-body1, html[lang|="zh"] .MuiTypography-body2': {
          lineHeight: type.zh.bodyLineHeight,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${alpha(roles.edge, 0.72)}`,
          boxShadow: webTheme.shadow.float,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: 'none',
          backgroundColor: roles.surface,
          boxShadow: webTheme.shadow.float,
        },
      },
    },
    MuiButtonBase: {
      styleOverrides: {
        // ButtonBase root sets `outline: 0`; re-apply the shared focus ring
        // at matching specificity so keyboard focus stays visible.
        root: {
          '&:focus-visible': {
            outline: `${webTheme.focus.width} solid ${action.fill}`,
            outlineOffset: webTheme.focus.offset,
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
          borderRadius: webTheme.radius.pill,
          paddingInline: webTheme.button.paddingInline,
          minHeight: webTheme.button.height,
        },
        sizeSmall: {
          minHeight: webTheme.button.denseHeight,
        },
        containedPrimary: {
          backgroundColor: action.fill,
          color: action.label,
          '&:hover': {
            backgroundColor: action.hover,
          },
          '&:active': {
            backgroundColor: action.pressed,
          },
        },
        outlined: {
          borderColor: roles.edge,
          backgroundColor: roles.surface,
        },
        text: {
          color: action.fill,
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: webTheme.radius.pill,
          border: `1px solid ${roles.edge}`,
          backgroundColor: surfaceVariant,
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: roles.surface,
          borderRadius: webTheme.radius.input,
          minHeight: webTheme.field.minHeight,
          '& fieldset': {
            borderColor: roles.edge,
          },
          '&:hover fieldset': {
            borderColor: roles.edgeStrong,
          },
          '&.Mui-focused fieldset': {
            borderWidth: 2,
          },
        },
        input: {
          padding: '12px 16px',
        },
        multiline: {
          padding: 0,
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: roles.surface,
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: roles.surface,
          borderRadius: webTheme.radius.input,
        },
      },
    },
  },
});
