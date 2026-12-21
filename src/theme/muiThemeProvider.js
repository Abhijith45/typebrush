"use client";

import { useEffect, useState } from "react";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { lightTheme } from "./lightTheme";
import { darkTheme } from "./darkTheme";
import { storageService } from "@/lib/storage/storageService";

export default function MuiThemeProvider({ children }) {
  const [activeTheme, setActiveTheme] = useState(() => {
    if (typeof window !== "undefined") {
      const initialTheme = document.documentElement.getAttribute("data-theme") || "dark";
      return initialTheme === "light" ? lightTheme : darkTheme;
    }
    return darkTheme;
  });

  useEffect(() => {
    // Run legacy storage migration safely
    storageService.migrateLegacyData();

    const syncTheme = () => {
      const current = document.documentElement.getAttribute("data-theme") || "dark";
      setActiveTheme(current === "light" ? lightTheme : darkTheme);
    };

    // Sync after hydration in case inline head script applied dark mode before React mounted.
    const rafId = requestAnimationFrame(syncTheme);

    // Watch for theme toggles dynamically
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === "data-theme") {
          syncTheme();
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  return (
    <ThemeProvider theme={activeTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
