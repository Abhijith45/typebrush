"use client";

import { createTheme } from "@mui/material/styles";

export const lightTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#AE4A2B", // Terracotta (60.4% sat, 5.51:1 contrast with white)
      dark: "#933C21",
      contrastText: "#FFFFFF"
    },
    background: {
      default: "#FAF7F2",
      paper: "#FFFFFF"
    },
    text: {
      primary: "#1C1917",
      secondary: "#57504A",
      disabled: "#78716C"
    },
    divider: "#DDD5C8"
  },
  typography: {
    fontFamily: [
      "var(--font-geist-sans)",
      "var(--font-sans)",
      "sans-serif"
    ].join(","),
    h1: {
      fontSize: "3rem",
      fontWeight: 600,
      letterSpacing: "-0.03em",
      lineHeight: 1,
      color: "#1C1917"
    },
    h2: {
      fontSize: "1.875rem",
      fontWeight: 600,
      letterSpacing: "-0.02em",
      lineHeight: 1.2,
      color: "#1C1917"
    },
    h3: {
      fontSize: "1.25rem",
      fontWeight: 600,
      lineHeight: 1.4,
      color: "#1C1917"
    },
    body1: {
      fontSize: "1rem",
      lineHeight: 1.5,
      color: "#57504A"
    }
  },
  shape: {
    borderRadius: 12
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#FAF7F2",
          color: "#57504A",
          transition: "background-color 300ms cubic-bezier(0.22, 1, 0.36, 1), color 300ms cubic-bezier(0.22, 1, 0.36, 1)"
        }
      }
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: "none",
          fontWeight: 600,
          borderRadius: 8,
          padding: "8px 12px",
          transition: "background-color 300ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms cubic-bezier(0.22, 1, 0.36, 1), color 300ms cubic-bezier(0.22, 1, 0.36, 1), transform 300ms cubic-bezier(0.22, 1, 0.36, 1)"
        }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: "#FFFFFF",
          border: "1px solid #DDD5C8",
          borderRadius: 16,
          boxShadow: "none"
        }
      }
    }
  }
});
