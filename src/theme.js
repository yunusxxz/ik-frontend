import { createTheme } from "@mui/material/styles";
import { COLORS } from "./constants/colors";

const theme = createTheme({
  palette: {
    mode: "light",
    background: {
      default: "#E3EDF9",
      paper: "#FFFFFF",
    },
    primary: {
      main: "#0B1220",
      contrastText: "#FFFFFF"
    },
    success: { main: "#16A34A" },
    warning: { main: "#D97706" },
    error: { main: "#DC2626" },
    info: { main: "#0891B2" },
    text: {
      primary: "#000000",
      secondary: "#000000"
    },
    divider: "rgba(2,6,23,0.12)"
  },
  shape: {
    borderRadius: 12
  },
  typography: {
    fontFamily: '"Inter","Roboto","Arial",sans-serif',
    h1: { fontWeight: 700, letterSpacing: "-0.02em", fontSize: 34 },
    h2: { fontWeight: 700, letterSpacing: "-0.02em", fontSize: 28 },
    h3: { fontWeight: 700, letterSpacing: "-0.01em", fontSize: 24 },
    h4: { fontWeight: 700, letterSpacing: "-0.01em", fontSize: 22 },
    h5: { fontWeight: 600, fontSize: 20 },
    h6: { fontWeight: 600, fontSize: 16 },
    subtitle1: { fontSize: 14, fontWeight: 600 },
    subtitle2: { fontSize: 13, fontWeight: 600 },
    body1: { fontSize: 14 },
    body2: { fontSize: 13 },
    button: { textTransform: "none", fontWeight: 600, fontSize: 14 }
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage: "none"
        }
      }
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: "rgba(255,255,255,0.8)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid rgba(2,6,23,0.08)",
          boxShadow: "0 2px 12px rgba(15,23,42,0.08)",
          color: "#0F172A"
        }
      }
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: "linear-gradient(180deg, #FFFFFF 0%, #F8FAFC 100%)",
          borderRight: "1px solid rgba(2,6,23,0.06)"
        }
      }
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          backgroundColor: "#FFFFFF",
          border: "1px solid rgba(2,6,23,0.12)"
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
          border: "1px solid rgba(2,6,23,0.12)"
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10
        },
        containedPrimary: {
          background: `linear-gradient(180deg, ${COLORS.primary} 0%, #2C6FE4 100%)`,
          boxShadow: "0 6px 16px rgba(59,130,246,0.25)"
        }
      }
    },
    MuiFormLabel: {
      styleOverrides: {
        root: {
          color: "#000000",
          opacity: 0.9,
          fontWeight: 600
        }
      }
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#000000",
          opacity: 0.9,
          fontWeight: 600
        }
      }
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: { color: "#475569" }
      }
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 0,
          marginInline: 0,
          cursor: 'pointer',
          '&.Mui-selected': {
            backgroundColor: '#FFC20E',
            color: '#000000',
            '& .MuiListItemText-root, & .MuiListItemText-primary, & .MuiListItemIcon-root': {
              color: '#000000'
            },
            '&:hover': { backgroundColor: '#FFC20E' }
          },
          '&:hover': { backgroundColor: 'transparent' }
        }
      }
    },
    MuiListItemIcon: {
      styleOverrides: {
        root: {
          minWidth: 36
        }
      }
    },
    MuiTabs: {
      styleOverrides: {
        indicator: {
          height: 3,
          borderRadius: 3
        }
      }
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          minHeight: 42,
          paddingInline: 12
        }
      }
    },
    MuiChip: {
      styleOverrides: {
        filled: {
          fontWeight: 600
        }
      }
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#6B7280"
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: COLORS.primary,
            borderWidth: 2
          }
        },
        notchedOutline: {
          borderColor: "#94A3B8",
          borderWidth: 1.5
        },
        input: {
          paddingTop: 11,
          paddingBottom: 11,
          fontSize: 14,
          color: "#0B1220"
        }
      }
    },
    MuiDataGrid: {
      styleOverrides: {
        root: {
          border: "1px solid rgba(2,6,23,0.12)",
          borderRadius: 12,
          "& .MuiDataGrid-columnHeaderTitle": { fontWeight: 700, color: "#000000" },
          "& .MuiDataGrid-cell": { fontSize: 14, color: "#000000" },
          "& .MuiDataGrid-withBorderColor": { borderColor: "rgba(2,6,23,0.12)" }
        },
        columnHeaders: {
          backgroundColor: "#F3F6FB",
          borderBottom: "1px solid rgba(2,6,23,0.12)"
        },
        row: {
          "&:hover": {
            backgroundColor: "rgba(2,6,23,0.02)"
          }
        }
      },
      defaultProps: {
        density: "compact",
        disableColumnMenu: false
      }
    }
  }
});

export default theme;
