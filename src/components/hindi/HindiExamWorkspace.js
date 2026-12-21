"use client";

import { useState, useCallback } from "react";
import Box from "@mui/material/Box";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import Switch from "@mui/material/Switch";
import Typography from "@mui/material/Typography";
import { createHindiComposer } from "@/lib/hindi-mapper";
import { trackHindiLayoutSelected } from "@/lib/analytics/ga";
import ExamSimulator from "@/components/exam/ExamSimulator";
import { notoSansDevanagari } from "./hindiFont";
import HindiExamNote from "./HindiExamNote";
import ImeWarningBanner from "./ImeWarningBanner";
import QuickInsertBar from "./QuickInsertBar";
import HindiVisualKeyboard from "./HindiVisualKeyboard";

export default function HindiExamWorkspace({
  presetId = "ssc-chsl-ldc",
  defaultLayout = "remington-gail",
  strictExamDefault = false
}) {
  const [layout, setLayout] = useState(defaultLayout);
  const [composer, setComposer] = useState(() => createHindiComposer(defaultLayout));
  const [showKeyboard, setShowKeyboard] = useState(!strictExamDefault);
  const [shiftActive, setShiftActive] = useState(false);
  const [imeWarning, setImeWarning] = useState(false);

  const handleLayoutChange = useCallback((_event, nextLayout) => {
    if (!nextLayout) return;
    setComposer(createHindiComposer(nextLayout));
    setLayout(nextLayout);
    setImeWarning(false);
    trackHindiLayoutSelected(nextLayout);
  }, []);

  return (
    <Box
      className={notoSansDevanagari.variable}
      sx={{ display: "flex", flexDirection: "column", gap: "1rem" }}
    >
      {/* Layout Switcher & Visual Keyboard Toggle */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          padding: "0.75rem 1rem",
          backgroundColor: "var(--surface-color)",
          border: "1px solid var(--border-color)",
          borderRadius: "12px"
        }}
      >
        <ToggleButtonGroup
          size="small"
          exclusive
          value={layout}
          onChange={handleLayoutChange}
          aria-label="Hindi keyboard layout"
          sx={{
            flexWrap: "wrap",
            "& .MuiToggleButton-root": { textTransform: "none", fontWeight: 600 }
          }}
        >
          <ToggleButton value="remington-gail">Mangal Remington Gail</ToggleButton>
          <ToggleButton value="inscript">Mangal Inscript</ToggleButton>
          <ToggleButton value="kruti-dev">Kruti Dev 010</ToggleButton>
        </ToggleButtonGroup>

        <FormControlLabel
          control={
            <Switch
              size="small"
              checked={showKeyboard}
              onChange={(e) => setShowKeyboard(e.target.checked)}
            />
          }
          label={<Typography sx={{ fontSize: "0.82rem" }}>Visual Keyboard</Typography>}
        />
      </Box>

      <HindiExamNote layout={layout} />
      <ImeWarningBanner visible={imeWarning} onDismiss={() => setImeWarning(false)} />

      <ExamSimulator
        key={`${presetId}-${layout}`}
        presetId={presetId}
        language="hi"
        layout={layout}
        fontClassName={notoSansDevanagari.className}
        strictExamDefault={strictExamDefault}
        hindiComposer={composer}
        onImeWarning={setImeWarning}
        onShiftChange={setShiftActive}
        TopSlotComponent={QuickInsertBar}
        bottomSlot={
          <HindiVisualKeyboard
            layout={layout}
            shiftActive={shiftActive}
            visible={showKeyboard}
            fontClassName={notoSansDevanagari.className}
          />
        }
      />
    </Box>
  );
}
