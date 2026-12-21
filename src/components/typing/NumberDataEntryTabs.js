"use client";

import { useState, useCallback } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Button from "@mui/material/Button";
import TypingTest from "./TypingTest";
import { DATA_ENTRY_MODES, getDataEntryPassage } from "@/lib/typing/dataEntryGenerator";

const TAB_CONFIG = [
  { value: DATA_ENTRY_MODES.NUMPAD, label: "Pure Numpad" },
  { value: DATA_ENTRY_MODES.DATES_CURRENCY, label: "Dates & Currency" },
  { value: DATA_ENTRY_MODES.ALPHANUMERIC, label: "Alphanumeric Codes" }
];

export default function NumberDataEntryTabs({ duration = 60 }) {
  const [activeMode, setActiveMode] = useState(DATA_ENTRY_MODES.NUMPAD);
  const [customPassage, setCustomPassage] = useState(null);

  const handleTabChange = useCallback((_event, nextMode) => {
    setActiveMode(nextMode);
    if (nextMode === DATA_ENTRY_MODES.NUMPAD) {
      setCustomPassage(null);
    } else {
      setCustomPassage(getDataEntryPassage(nextMode, null, true));
    }
  }, []);

  const handleNextDrill = useCallback(() => {
    if (activeMode === DATA_ENTRY_MODES.NUMPAD) return;
    setCustomPassage((prev) => getDataEntryPassage(activeMode, prev?.id ?? null));
  }, [activeMode]);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          borderBottom: "1px solid var(--border-color)"
        }}
      >
        <Tabs
          value={activeMode}
          onChange={handleTabChange}
          aria-label="Data-entry drill modes"
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            "& .MuiTab-root": {
              textTransform: "none",
              fontWeight: 600,
              color: "var(--sub-color)"
            },
            "& .Mui-selected": {
              color: "var(--accent-color) !important"
            },
            "& .MuiTabs-indicator": {
              backgroundColor: "var(--accent-color)"
            }
          }}
        >
          {TAB_CONFIG.map((tab) => (
            <Tab key={tab.value} value={tab.value} label={tab.label} />
          ))}
        </Tabs>

        {activeMode !== DATA_ENTRY_MODES.NUMPAD && (
          <Button
            size="small"
            variant="outlined"
            onClick={handleNextDrill}
            sx={{
              textTransform: "none",
              borderColor: "var(--border-color)",
              color: "var(--main-color)",
              mb: { xs: 1, sm: 0 }
            }}
          >
            New Drill Set
          </Button>
        )}
      </Box>

      <TypingTest
        key={activeMode}
        duration={duration}
        mode="number"
        customPassage={activeMode === DATA_ENTRY_MODES.NUMPAD ? null : customPassage}
      />
    </Box>
  );
}
