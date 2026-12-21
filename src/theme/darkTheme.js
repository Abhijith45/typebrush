"use client";

import { createTheme } from "@mui/material/styles";

export const darkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#D97855", // Warm Terracotta (63.5% sat, 6.05:1 contrast with #131209)
      light: "#E28D6E",
      contrastText: "#131209"
    },
    background: {
      default: "#131209",
      paper: "#1F1F1F"
    },
    text: {
      primary: "#F5F2EC",
      secondary: "#B5AEA2", // 6.79:1 on #272727
      disabled: "#8A8377"
    },
    divider: "#313131"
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
      color: "#F5F2EC"
    },
    h2: {
      fontSize: "1.875rem",
      fontWeight: 600,
      letterSpacing: "-0.02em",
      lineHeight: 1.2,
      color: "#F5F2EC"
    },
    h3: {
      fontSize: "1.25rem",
      fontWeight: 600,
      lineHeight: 1.4,
      color: "#F5F2EC"
    },
    body1: {
      fontSize: "1rem",
      lineHeight: 1.5,
      color: "#F5F2EC"
    }
  },
  shape: {
    borderRadius: 12
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#131209",
          color: "#F5F2EC",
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
          backgroundColor: "#1F1F1F",
          border: "1px solid #313131",
          borderRadius: 16,
          boxShadow: "none"
        }
      }
    }
  }
});
